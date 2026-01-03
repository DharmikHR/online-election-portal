const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
  election:  { type: mongoose.Schema.Types.ObjectId, ref: 'Election', required: true, index: true },
  voter:     { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true, index: true },
  candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },
}, { timestamps: true });

// Prevent multiple votes by the same user for the same election
voteSchema.index({ election: 1, voter: 1 }, { unique: true });

module.exports = mongoose.model('Vote', voteSchema);
