const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Election = require('../models/Election');
const Candidate = require('../models/Candidate');
const Vote = require('../models/Vote');
const { Types } = require('mongoose');

// const requireAuth = require('../middlewares/requireAuth');

// If you already have auth middleware that sets req.user._id, reuse it:
const requireAuth = (req, res, next) => {
  if (req.user && req.user._id) return next();
  // If you use cookies/JWT middleware elsewhere, remove this and use yours.
  return res.status(401).json({ message: 'Not authenticated' });
};

// Helpers
const startOfNow = () => {
  const d = new Date();
  return d; // use exact "now" (not 00:00)
};

// GET /api/elections/public  -> { active:[], upcoming:[] }
router.get('/public', async (req, res) => {
  try {
    const now = startOfNow();

    const active = await Election.find({
      startDate: { $lte: now },
      endDate: { $gte: now },
      status: { $nin: ['stopped', 'completed', 'ended'] }
    })
      .sort({ startDate: -1 })
      .select('title startDate endDate positions candidates description')
      .populate('positions', 'description')
      .populate('candidates', 'firstname lastname name') // adapt to your schema
      .lean();

    const upcoming = await Election.find({
      startDate: { $gt: now },
      status: { $nin: ['stopped', 'completed', 'ended'] }
    })
      .sort({ startDate: 1 })
      .select('title startDate endDate positions candidates description')
      .populate('positions', 'description')
      .populate('candidates', 'firstname lastname name')
      .lean();

    res.json({ active, upcoming });
  } catch (err) {
    console.error('GET /public error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/public-elections/results
// Returns completed elections with winner + total votes (public)
router.get('/results', async (req, res) => {
  try {
    const cutoff = new Date(Date.now() - 2*24*60*60*1000); // 48h
    // 1) fetch completed elections
    const elections = await Election.find({
      status: { $in: ['completed', 'ended'] },
      
      endDate: { $gte: cutoff }
    })
      .select('title startDate endDate position positions winnerName winnerParty winnerPhoto winnerCandidateId createdAt status')
      .populate('positions', 'description name')
      .populate({ path: 'position', select: 'description name', strictPopulate: false })
      .sort({ endDate: -1, createdAt: -1 })
      .lean();

    if (!elections.length) return res.json([]);

    // 2) get total votes per election
    const ids = elections.map(e => new mongoose.Types.ObjectId(e._id));
    const totals = await Vote.aggregate([
      { $match: { election: { $in: ids } } },
      { $group: { _id: '$election', total: { $sum: 1 } } }
    ]);
    const tmap = new Map(totals.map(t => [String(t._id), t.total]));

    // 3) shape
    const rows = elections.map(e => ({
      _id: e._id,
      title: e.title,
      positionLabel: Array.isArray(e.positions) && e.positions.length
        ? e.positions.map(p => p?.description || p?.name).filter(Boolean).join(', ')
        : (e?.position?.description || e?.position?.name || '—'),
      winnerName: e.winnerName || '',
      winnerParty: e.winnerParty || '',
      winnerPhoto: e.winnerPhoto || '',
      totalVotes: tmap.get(String(e._id)) || 0,
      endDate: e.endDate,
      status: e.status
    }));

    res.json(rows);
  } catch (err) {
    console.error('[public results] list error:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});

// GET /api/public-elections/results/:id
// Returns a single election with per-candidate counts (public)
router.get('/results/:id', async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid id' });
    }

    const election = await Election.findById(id)
      .select('title description startDate endDate position positions status winnerName winnerParty winnerPhoto winnerCandidateId candidates')
      .populate('positions', 'description name')
      .populate({ path: 'position', select: 'description name', strictPopulate: false })
      .populate('candidates', 'firstname lastname name party partyName photo photoUrl avatar image')
      .lean();

    if (!election) return res.status(404).json({ message: 'Not found' });


     // block if more than 2 days since endDate
    const cutoff = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    const endedAt = election.endDate || election.endedAt; // support either field
    if (endedAt && new Date(endedAt) < cutoff) {
      return res.status(403).json({ message: 'Results unavailable — viewing period expired.' });
    }

    // Aggregate votes per candidate
    const counts = await Vote.aggregate([
      { $match: { election: new mongoose.Types.ObjectId(id) } },
      { $group: { _id: '$candidate', votes: { $sum: 1 } } }
    ]);
    const cmap = new Map(counts.map(c => [String(c._id), c.votes]));
    const totalVotes = counts.reduce((a, b) => a + b.votes, 0);

    // Attach votes & display fields
    const cands = (election.candidates || []).map(c => {
      const votes = cmap.get(String(c._id)) || 0;
      const name =
        [c.firstname, c.lastname].filter(Boolean).join(' ') ||
        c.name || 'Unknown';
      const party = c.partyName || c.party || '';
      const photo = c.photoUrl || c.photo || c.avatar || c.image || '';
      const percent = totalVotes ? +(votes * 100 / totalVotes).toFixed(2) : 0;
      return {
        _id: c._id,
        name, party, photo, votes, percent
      };
    }).sort((a, b) => b.votes - a.votes);

    // winner (use stored fields if present; else infer top)
    let winner = {
      name: election.winnerName || '',
      party: election.winnerParty || '',
      photo: election.winnerPhoto || '',
      candidateId: election.winnerCandidateId || null
    };
    if (!winner.name && cands.length && cands[0].votes > 0) {
      winner = {
        name: cands[0].name,
        party: cands[0].party,
        photo: cands[0].photo,
        candidateId: cands[0]._id
      };
    }

    const positionLabel = Array.isArray(election.positions) && election.positions.length
      ? election.positions.map(p => p?.description || p?.name).filter(Boolean).join(', ')
      : (election?.position?.description || election?.position?.name || '—');

    res.json({
      _id: election._id,
      title: election.title,
      description: election.description || '',
      startDate: election.startDate,
      endDate: election.endDate,
      status: election.status,
      positionLabel,
      totalVotes,
      winner,
      candidates: cands
    });
  } catch (err) {
    console.error('[public results] detail error:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});


// GET /api/elections/:id  -> full details
router.get('/:id', async (req, res) => {

  const { id } = req.params;
  if (!Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid id' });
  }
  try {
    const el = await Election.findById(req.params.id)
      .populate('positions', 'description')
      .populate({
        path: 'candidates',
        // include every common field name you might have
        select: 'firstname lastname name photo avatar imageUrl profilePic'
      })
      .lean();

    if (!el) return res.status(404).json({ message: 'Election not found' });
    res.json(el);
  } catch (err) {
    console.error('GET /elections/:id error', err);
    res.status(500).json({ message: 'Server error' });
  }
});
// GET /api/elections/:id/voted  -> { voted: boolean }
router.get('/:id/voted', requireAuth, async (req, res) => {
  try {
    const voted = await Vote.exists({ election: req.params.id, voter: req.user._id });
    res.json({ voted: !!voted });
  } catch (err) {
    console.error('GET /:id/voted error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/elections/:id/vote  -> cast vote
router.post('/:id/vote', requireAuth, async (req, res) => {
  try {
    const { candidateId } = req.body;
    if (!candidateId) return res.status(400).json({ message: 'candidateId is required' });

    const el = await Election.findById(req.params.id).lean();
    if (!el) return res.status(404).json({ message: 'Election not found' });

    const now = new Date();
    if (now < new Date(el.startDate)) return res.status(400).json({ message: 'Election not started' });
    if (now > new Date(el.endDate)) return res.status(400).json({ message: 'Election completed' });

    // candidate must belong to this election
    const isMember =
      Array.isArray(el.candidates) &&
      el.candidates.some(c => String(c) === String(candidateId));
    if (!isMember) {
      return res.status(400).json({ message: 'Candidate does not belong to this election' });
    }

    // Create vote (unique index prevents duplicates)
    await Vote.create({
      election: el._id,
      voter: req.user._id,
      candidate: candidateId,
    });

    res.json({ message: 'Vote successfully submitted' });
  } catch (err) {
    // handle duplicate key gracefully
    if (err && err.code === 11000) {
      return res.status(409).json({ message: 'You already voted in this election' });
    }
    console.error('POST /:id/vote error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/elections/:id/results  -> { rows:[{candidate, votes}], winner }
router.get('/:id/results', async (req, res) => {
  try {
    const el = await Election.findById(req.params.id).lean();
    if (!el) return res.status(404).json({ message: 'Election not found' });

    const tallies = await Vote.aggregate([
      { $match: { election: el._id } },
      { $group: { _id: '$candidate', votes: { $sum: 1 } } },
      { $sort: { votes: -1 } }
    ]);

    const candIds = el.candidates || [];
    const candidates = await Candidate.find({ _id: { $in: candIds } })
      .select('firstname lastname name')
      .lean();

    const mapVotes = new Map(tallies.map(t => [String(t._id), t.votes]));
    const rows = candidates.map(c => {
      const name = [c.firstname, c.lastname].filter(Boolean).join(' ') || c.name || 'Unknown';
      return {
        candidateId: String(c._id),
        name,
        votes: mapVotes.get(String(c._id)) || 0
      };
    }).sort((a, b) => b.votes - a.votes);

    const winner = rows[0] || null;
    res.json({ rows, winner });
  } catch (err) {
    console.error('GET /:id/results error', err);
    res.status(500).json({ message: 'Server error' });
  }
});



module.exports = router;
