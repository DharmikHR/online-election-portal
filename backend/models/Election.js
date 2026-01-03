// backend/models/Election.js
const mongoose = require('mongoose');

const { Schema } = mongoose;

const Vote = require('./Vote'); // <-- add this

const electionSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },

    // If you already have these, leave them as-is:
    positions: [{ type: Schema.Types.ObjectId, ref: 'Position' }],
    candidates: [{ type: Schema.Types.ObjectId, ref: 'Candidate' }],
    winner: { type: Schema.Types.Mixed }, // id/object/string per your existing code
    winnerCandidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', default: null },
    winnerName: { type: String, default: '' },
    winnerParty: { type: String, default: '' },
    winnerPhoto: { type: String, default: '' },

    // NEW:
    status: {
      type: String,
      enum: ['scheduled', 'live', 'stopped', 'completed'],
      default: 'scheduled',
    },
  },
  { timestamps: true } // NEW: adds createdAt/updatedAt
);


const computeTotalCandidates = (doc) => {
  if (!doc) return;
  const { candidates } = doc;
  doc.totalCandidates = Array.isArray(candidates) ? candidates.length : 0;
};

electionSchema.pre('save', function setDerivedFields(next) {
  computeTotalCandidates(this);
  next();
});

electionSchema.pre('findOneAndUpdate', function syncDerived(next) {
  const update = this.getUpdate() || {};
  const set = update.$set || (update.$set = {});

  if (Array.isArray(update.candidates)) {
    set.totalCandidates = update.candidates.length;
  } else if (Array.isArray(set.candidates)) {
    set.totalCandidates = set.candidates.length;
  }

  next();
});

electionSchema.virtual('positionNames').get(function derivePositionNames() {
  const names = new Set();

  const appendName = (value) => {
    if (!value) return;
    if (typeof value === 'string') {
      if (value.trim()) names.add(value.trim());
      return;
    }
    if (value?.description) {
      names.add(value.description);
      return;
    }
    if (value?.name) {
      names.add(value.name);
      return;
    }
  };

  if (Array.isArray(this.positions)) {
    this.positions.forEach((position) => {
      appendName(position);
    });
  }

  if (Array.isArray(this.candidates)) {
    this.candidates.forEach((candidate) => {
      if (!candidate) return;
      appendName(candidate.position);
    });
  }

  return Array.from(names);
});

electionSchema.virtual('positionLabel').get(function derivePositionLabel() {
  const names = this.positionNames;
  if (!names.length) return '';
  return names.join(', ');
});

electionSchema.virtual('displayWinner').get(function deriveDisplayWinner() {
  if (typeof this.winnerName === 'string' && this.winnerName.trim()) {
    return this.winnerName.trim();
  }

  const winnerDoc = this.winner;
  if (winnerDoc && typeof winnerDoc === 'object') {
    const parts = [winnerDoc.firstname, winnerDoc.lastname].filter(Boolean);
    if (parts.length) return parts.join(' ');
    if (winnerDoc.fullname) return winnerDoc.fullname;
    if (winnerDoc.name) return winnerDoc.name;
  }

  if (winnerDoc) {
    return String(winnerDoc);
  }

  return '';
});

// Has this user already voted in this election?
electionSchema.statics.hasUserVoted = async function (electionId, userId) {
  const voted = await Vote.exists({ election: electionId, voter: userId });
  return !!voted;
};

// Cast a vote (with simple safety checks)
electionSchema.statics.castVote = async function (electionId, userId, candidateId) {
  const Election = this;

  // Load the election and validate window & candidate
  const e = await Election.findById(electionId).lean();
  if (!e) throw new Error('Election not found');

  // If admin stopped/closed this election, do not allow voting
  if (e.status && (e.status === 'stopped' || e.status === 'ended' || e.status === 'completed')) {
    throw new Error('Election closed');
  }


  const now = new Date();
  if (e.startDate && now < new Date(e.startDate)) throw new Error('Election not started');
  if (e.endDate && now > new Date(e.endDate)) throw new Error('Election ended');

  if (Array.isArray(e.candidates) && e.candidates.length) {
    const allowed = e.candidates.map(String).includes(String(candidateId));
    if (!allowed) throw new Error('Invalid candidate for this election');
  }

  // Create vote (unique index election+voter prevents duplicates)
  await Vote.create({ election: electionId, voter: userId, candidate: candidateId });
  return true;
};



module.exports = mongoose.model('Election', electionSchema);