// backend/routes/elections.js
const express = require('express');
const router = express.Router();
const Election = require('../models/Election');
const requireAuth = require('../middlewares/requireAuth');

// GET /api/elections/upcoming
router.get('/upcoming', async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // Show elections that have not ended yet (ongoing + future)
    const elections = await Election.find({
      endDate: { $gte: startOfToday },
      status: { $nin: ['completed', 'stopped'] }   // ⬅️ don’t send closed elections
    })
      .select('title description startDate endDate positions candidates createdAt status') // ⬅️ include status
      .populate('positions', 'description')
      .populate('candidates', 'firstname lastname')
      .sort({ startDate: 1, createdAt: -1 })
      .lean();


    return res.json(elections);
  } catch (err) {
    console.error('[GET /api/elections/upcoming] error:', err.stack || err);
    // Send a useful error in dev so you can see root cause
    return res.status(500).json({
      message: 'Failed to fetch upcoming elections',
      error: err.message
    });
  }
});

// GET /api/elections/:id (keep your existing one; add logging)
router.get('/:id', async (req, res) => {
  try {
    const e = await Election.findById(req.params.id)
      .populate('positions', 'description')
      .populate('candidates', 'firstname lastname');
    if (!e) return res.status(404).json({ message: 'Election not found' });
    return res.json(e);
  } catch (err) {
    console.error('[GET /api/elections/:id] error:', err.stack || err);
    return res.status(500).json({ message: 'Server Error', error: err.message });
  }
});


router.get('/:id/voted', requireAuth, async (req, res) => {
  try {
    const voted = await Election.hasUserVoted(req.params.id, req.user._id); // <-- _id
    return res.json({ voted }); // <-- matches frontend expectation
  } catch (err) {
    console.error('[GET /api/elections/:id/voted] error:', err.stack || err);
    return res.status(500).json({ message: 'Server Error', error: err.message });
  }
});


router.post('/:id/vote', requireAuth, async (req, res) => {
  try {
    const { candidateId } = req.body;
    await Election.castVote(req.params.id, req.user._id, candidateId); // <-- _id
    return res.json({ message: 'Vote cast successfully' });
  } catch (err) {
    console.error('[POST /api/elections/:id/vote] error:', err.stack || err);
    return res.status(500).json({ message: 'Server Error', error: err.message });
  }
});

module.exports = router;
