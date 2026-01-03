const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = require('../models/User');
const PendingUser = require('../models/PendingUser');
const Candidate = require('../models/Candidate');
const Position = require('../models/Position');
const Election = require('../models/Election');
const Vote = require('../models/Vote');

const path = require('path');   // ✅ add this
const fs = require('fs');       // (you already have this one, just make sure it’s there)
const multer = require('multer');

const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path.basename(file.originalname, ext).replace(/\s+/g, '_').replace(/[^\w\-]/g, '');
    cb(null, `${Date.now()}_${safeBase}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp|gif/;
  const mimetypeOK = allowed.test(file.mimetype.toLowerCase());
  const extOK = allowed.test(path.extname(file.originalname).toLowerCase());
  if (mimetypeOK && extOK) return cb(null, true);
  cb(new Error('Only image files are allowed (jpg, jpeg, png, webp, gif)'));
};

async function computeWinnerForElection(electionId) {
  // 1) Count votes per candidate for this election
  const top = await Vote.aggregate([
    { $match: { election: new mongoose.Types.ObjectId(electionId) } },
    { $group: { _id: '$candidate', votes: { $sum: 1 } } },
    { $sort: { votes: -1, _id: 1 } },
    { $limit: 1 }
  ]);

  if (!top.length) return null;

  // 2) Load candidate for denormalized display fields
  const candId = top[0]._id;
  const cand = await Candidate.findById(candId)
    .select('firstname lastname name party partyName photo avatar image photoUrl');

  // 3) Normalize name/party/photo
  const fullName =
    [cand?.firstname, cand?.lastname].filter(Boolean).join(' ') ||
    cand?.name ||
    'Unknown';

  const party =
    cand?.partyName || cand?.party || '';

  const photo =
    cand?.photoUrl || cand?.photo || cand?.avatar || cand?.image || '';

  return {
    candidateId: candId,
    winnerName: fullName,
    winnerParty: party,
    winnerPhoto: photo
  };
}


const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 2MB (change if you want bigger)
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'));
    }
    cb(null, true);
  },
});


// @route   GET /api/admin/voters
// @desc    Get all registered voters
// @access  Private (for Admins)
router.get('/voters', async (req, res) => {
  try {
    // Find all documents in the User collection.
    // The .select('-password') part excludes the password field from the results.
    const voters = await User.find({}).select('-password');

    res.json(voters); // Send the list of voters as a JSON response.

  } catch (err) {
    console.error('Error fetching voters:', err.message);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

router.get('/voters/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Voter not found' });
    }
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

// PUT (update) a voter by ID
router.put('/voters/:id', async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: req.body }, // Use $set to update only the provided fields
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'Voter not found' });
    }

    res.json(updatedUser);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

router.delete('/voters/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'Voter not found' });
    }

    res.json({ success: true, message: 'Voter deleted successfully' });

  } catch (err) {
    console.error('Error deleting voter:', err.message);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});



// 1. GET all pending user requests
router.get('/pending-users', async (req, res) => {
  try {
    const pendingUsers = await PendingUser.find({});
    res.json(pendingUsers);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// 2. APPROVE a user request
router.post('/approve-user/:id', async (req, res) => {
  try {
    const pendingUser = await PendingUser.findById(req.params.id);
    if (!pendingUser) {
      return res.status(404).json({ message: 'Pending user not found' });
    }

    // Create a new User with the data from the pending user
    const newUser = new User({
      ...pendingUser._doc // _doc contains the raw document data
    });
    await newUser.save();

    // Delete the user from the pending collection
    await PendingUser.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'User approved successfully!' });
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// 3. DENY (delete) a user request
router.delete('/deny-user/:id', async (req, res) => {
  try {
    const pendingUser = await PendingUser.findByIdAndDelete(req.params.id);
    if (!pendingUser) {
      return res.status(404).json({ message: 'Pending user not found' });
    }
    res.json({ success: true, message: 'User request denied.' });
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

router.get('/candidates', async (req, res) => {
  try {
    // .populate() will fetch the full Position document (including its description)
    const candidates = await Candidate.find({}).populate('position');
    res.json(candidates);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

router.put('/candidates/:id', /*requireAdmin,*/ async (req, res) => {
  try {
    // Only allow these fields to be edited (adjust if your schema differs)
    const ALLOWED = ['firstname', 'lastname', 'platform', 'position', 'photo'];
    const update = {};
    for (const key of ALLOWED) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }
    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: 'No editable fields provided' });
    }

    const opts = { new: true, runValidators: true };
    const cand = await Candidate.findByIdAndUpdate(req.params.id, update, opts)
      .populate('position');
    if (!cand) return res.status(404).json({ message: 'Candidate not found' });

    res.json({ message: 'Candidate updated', candidate: cand });
  } catch (err) {
    console.error('PUT /candidates/:id', err);
    res.status(500).json({ message: 'Server Error' });
  }
});
router.post(
  '/candidates',
  (req, res, next) => {
    // wrap upload to handle Multer errors gracefully
    upload.single('photo')(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({ message: 'Image too large. Max 20MB.' });
          }
          return res.status(400).json({ message: `Upload error: ${err.message}` });
        }
        return res.status(400).json({ message: err.message });
      }
      next();
    });
  },
  async (req, res) => {
    try {
      // IMPORTANT: the frontend must send these fields in FormData
      // keys: firstname, lastname, position, platform, and file under 'photo'
      const { firstname, lastname, position, platform } = req.body;

      if (!firstname || !lastname || !position) {
        return res.status(400).json({ message: 'firstname, lastname, and position are required.' });
      }

      // Build photo URL if a file was uploaded
      let photoUrl = '';
      if (req.file) {
        // served via /uploads in server.js
        photoUrl = `/uploads/${req.file.filename}`;
      }

      // Create and save
      const candidate = new Candidate({
        firstname,
        lastname,
        position, // ObjectId string expected
        platform: platform || '',
        photo: photoUrl, // assumes Candidate schema has 'photo' (String)
      });

      const saved = await candidate.save();

      // populate position for the UI to show description immediately
      await saved.populate('position');

      res.status(201).json(saved);
    } catch (err) {
      console.error('Create candidate failed:', err);
      res.status(500).json({ message: 'Failed to create candidate', detail: err.message });
    }
  }
);




// --- POSITION ROUTES ---

// GET all positions
router.get('/positions', async (req, res) => {
  try {
    const positions = await Position.find({});
    res.json(positions);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

router.get('/positions/:id', async (req, res) => {
  try {
    const position = await Position.findById(req.params.id);
    if (!position) {
      return res.status(404).json({ message: 'Position not found' });
    }
    res.json(position);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// POST (create) a new position
router.post('/positions', async (req, res) => {
  try {
    const newPosition = new Position(req.body);
    await newPosition.save();
    res.json(newPosition);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// PUT (update) a position
router.put('/elections/:id', async (req, res) => {
  try {
    const { title, startDate, endDate, positions, candidates, winner, status } = req.body;

    if (startDate && endDate && new Date(startDate) >= new Date(endDate)) {
      return res.status(400).json({ message: 'endDate must be after startDate' });
    }

    const update = {};
    if (title !== undefined) update.title = title;
    if (startDate !== undefined) update.startDate = new Date(startDate);
    if (endDate !== undefined) update.endDate = new Date(endDate);
    if (Array.isArray(positions)) update.positions = positions;
    if (Array.isArray(candidates)) update.candidates = candidates;
    if (winner !== undefined) update.winner = winner;
    if (status !== undefined) update.status = status;

    const updated = await Election.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true, runValidators: true }
    )
      .populate('candidates')
      .populate('positions');

    if (!updated) return res.status(404).json({ message: 'Election not found' });
    res.json(updated);
  } catch (err) {
    console.error('Error updating election:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

router.put('/elections/:id/start', async (req, res) => {
  try {
    const updated = await Election.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: 'live',                 // ✅ mark live
          startedAt: new Date(),          // optional: keep an audit
        },
        $unset: { stoppedAt: 1, endedAt: 1 }
      },
      { new: true }
    );
    return res.json(updated);

    if (!updated) return res.status(404).json({ message: 'Election not found' });
    res.json({ success: true, election: updated });
  } catch (err) {
    console.error('Error starting election:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

// GET /api/admin/elections/:id/details
// Returns one election with candidates (and positions) populated
router.get('/elections/:id/details', async (req, res) => {
  try {
    const election = await Election.findById(req.params.id)
      .populate({
        path: 'candidates',
        select: 'firstname lastname platform photo position', // add party here if you later add it to the schema
        populate: { path: 'position', select: 'description' }
      })
      .populate('positions', 'description');

    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    // Include a friendly winnerName if your model exposes it
    const obj = election.toObject();
    if (typeof election.getWinnerName === 'function') {
      obj.winnerName = election.getWinnerName();
    }

    return res.json(obj);
  } catch (err) {
    console.error('GET /api/admin/elections/:id/details error:', err);
    return res.status(500).json({ message: 'Server Error' });
  }
});


// ---------- STOP ----------
router.put('/elections/:id/stop', async (req, res) => {
  try {
    const updated = await Election.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: 'stopped',               // ✅ mark ended/closed (we’ll also treat 'stopped' as ended on the UI)
          endedAt: undefined,
        },
        $unset: { startedAt: 1 }
      },
      { new: true }
    );
    return res.json(updated);

    if (!updated) return res.status(404).json({ message: 'Election not found' });
    res.json({ success: true, election: updated });
  } catch (err) {
    console.error('Error stopping election:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

// ---------- END (close permanently now) ----------
router.put('/elections/:id/end', async (req, res) => {
  try {
    const id = req.params.id;
    const now = new Date();

    // compute winner (may return null if no votes)
    const winner = await computeWinnerForElection(id);

    const $set = {
      status: 'completed',   // final/ended state (matches your schema enum)
      endedAt: now,
      endDate: now           // force ended by date too (so date-based lists agree)
    };

    if (winner) {
      $set.winnerCandidateId = winner.candidateId;
      $set.winnerName = winner.winnerName;
      $set.winnerParty = winner.winnerParty;
      $set.winnerPhoto = winner.winnerPhoto;
    } else {
      // optional: keep fields empty
      $set.winnerCandidateId = null;
      $set.winnerName = '';
      $set.winnerParty = '';
      $set.winnerPhoto = '';
    }

    const updated = await Election.findByIdAndUpdate(
      id,
      { $set, $unset: { startedAt: 1 } },
      { new: true }
    );

    return res.json(updated);
  } catch (err) {
    console.error('Error ending election:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});


// GET results (live) for a given election
// Returns: { counts: [{ candidate: <ObjectId>, votes: <number> }, ...] }
router.get('/elections/:id/results', /* requireAuth or requireAdmin */ async (req, res) => {
  try {
    const electionId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(electionId)) {
      return res.status(400).json({ message: 'Invalid election id' });
    }

    // Aggregate live votes for this election
    const counts = await Vote.aggregate([
      { $match: { election: new mongoose.Types.ObjectId(electionId) } },
      { $group: { _id: '$candidate', votes: { $sum: 1 } } },
      { $sort: { votes: -1 } }
    ]);

    // Uniform shape
    const normalized = counts.map(c => ({ candidate: c._id, votes: c.votes }));
    return res.json({ counts: normalized });
  } catch (err) {
    console.error('[GET /api/admin/elections/:id/results] error:', err);
    return res.status(500).json({ message: 'Server Error' });
  }
});



// DELETE a position
router.delete('/elections/:id', async (req, res) => {
  try {
    // Optional safety guard:
    // const current = await Election.findById(req.params.id);
    // if (!current) return res.status(404).json({ message: 'Election not found' });
    // if (current.status === 'live') {
    //   return res.status(400).json({ message: 'Stop the live election before deleting' });
    // }

    const deleted = await Election.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Election not found' });

    // TODO (optional): If you also store votes/ballots tied to this election,
    // delete or detach those here to avoid orphans.

    res.json({ success: true });
  } catch (err) {
    console.error('Error deleting election:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});




router.get('/dashboard-stats', async (req, res) => {
  try {
    // Run all count queries in parallel for efficiency
    const [positionCount, candidateCount, voterCount] = await Promise.all([
      Position.countDocuments(),
      Candidate.countDocuments(),
      User.countDocuments()
    ]);

    // For now, votersVoted is hardcoded. We will implement this later.
    const votersVotedCount = 0;

    res.json({
      positions: positionCount,
      candidates: candidateCount,
      voters: voterCount,
      votes: votersVotedCount
    });

  } catch (err) {
    console.error('Error fetching dashboard stats:', err.message);
    res.status(500).send('Server Error');
  }
});


// DELETE a candidate
router.delete('/candidates/:id', async (req, res) => {
  try {
    // This line declares the 'candidate' variable, which was likely missing
    const candidate = await Candidate.findByIdAndDelete(req.params.id);

    // This line can now correctly check if a candidate was found before being deleted
    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    res.json({ success: true, message: 'Candidate deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// GET a single candidate by ID
router.get('/candidates/:id', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id).populate('position');
    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }
    res.json(candidate);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

router.put('/candidates/:id', async (req, res) => {
  try {
    const updatedCandidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true } // This option returns the new, updated document
    );

    if (!updatedCandidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    res.json(updatedCandidate);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});


// REPLACE your existing GET /elections route with this one

router.get('/elections', async (req, res) => {
  try {
    // This now correctly populates the 'positions' array field
    const elections = await Election.find({})
      .populate('positions') // <-- This is the corrected line
      .populate('candidates')
      .sort({ startDate: -1 });
    res.json(elections);
  } catch (err) {
    console.error("Error fetching elections:", err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

// POST a new election
// REPLACE the existing POST /elections route with this one

// ... (keep all your other routes)

// --- ELECTION ROUTES ---

// REPLACE your existing POST /elections route with this one
router.post('/elections', async (req, res) => {
  // The form sends a single 'position', but the schema expects an array of 'positions'.
  const { title, position, candidates, startDate, endDate } = req.body;
  try {
    const newElection = new Election({
      title,
      positions: [position], // We wrap the single position ID in an array here to match the schema.
      candidates,
      startDate,
      endDate
    });

    await newElection.save();
    // Repopulate the saved document to send back the full details
    const populatedElection = await Election.findById(newElection._id).populate('positions').populate('candidates');
    res.status(201).json(populatedElection);
  } catch (err) {
    console.error("Error creating election:", err);
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
});

// ... (keep your other GET and DELETE election routes)

// DELETE an election
router.delete('/elections/:id', async (req, res) => {
  try {
    const election = await Election.findByIdAndDelete(req.params.id);
    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }
    res.json({ success: true, message: 'Election deleted' });
  } catch (err) {
    res.status(500).send('Server Error');
  }
});



// ----- Elections (Admin CRUD) -----

// Create election with candidate ids
router.post('/elections', async (req, res) => {
  try {
    const { title, startDate, endDate, candidateIds } = req.body;

    if (!title || !startDate || !endDate) {
      return res.status(400).json({ message: 'title, startDate and endDate are required' });
    }
    if (new Date(startDate) >= new Date(endDate)) {
      return res.status(400).json({ message: 'endDate must be after startDate' });
    }

    // Validate candidates exist (optional strong validation)
    let candidates = [];
    if (Array.isArray(candidateIds) && candidateIds.length) {
      candidates = await Candidate.find({ _id: { $in: candidateIds } }).select('_id');
    }

    const e = new Election({
      title,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      candidates: candidates.map(c => c._id),
    });

    await e.save();
    res.json({ success: true, election: e });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
});

router.get('/elections/latest', async (req, res) => {
  try {
    const latest = await sortByStartOrCreated(
      Election.find({})
        .populate('candidates')
        .populate('positions')
    ).limit(1);

    if (!latest || !latest.length) {
      return res.status(404).json({ message: 'No elections found' });
    }
    res.json(latest[0]);
  } catch (err) {
    console.error('Error fetching latest election:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

// Delete election
router.delete('/elections/:id', async (req, res) => {
  try {
    const e = await Election.findByIdAndDelete(req.params.id);
    if (!e) return res.status(404).json({ message: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});





module.exports = router;