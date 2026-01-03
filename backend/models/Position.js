const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const positionSchema = new Schema({
    description: {
        type: String,
        required: true,
        unique: true
    },
    currentHolder: {
        type: String,
        trim: true,
        default: ''
    },
    candidate: {
        type: Schema.Types.ObjectId,
        ref: 'Candidate', // Links to a document in the 'candidates' collection
        required: true
    },
    termStart: {
        type: Date,
        required: true
    },
    termEnd: {
        type: Date,
        required: true
    },
    currentHolderCandidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', default: null },
currentHolderName:        { type: String, default: '' },
currentHolderParty:       { type: String, default: '' },
currentHolderPhoto:       { type: String, default: '' },
currentHolderElectionId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Election', default: null },

}, { timestamps: true });

module.exports = mongoose.model('Position', positionSchema);