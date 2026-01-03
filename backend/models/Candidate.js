const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const candidateSchema = new Schema({
    firstname: {
        type: String,
        required: true
    },
    lastname: {
        type: String,
        required: true
    },
    position: {
        type: Schema.Types.ObjectId, // This links to a Position document
        ref: 'Position', // The model to use for the link
        required: true
    },
    platform: {
        type: String,
        default: ''
    },
    photo: {
        type: String, // URL to the photo
        default: 'https://placehold.co/100x100/CCCCCC/000000?text=C'
    }
}, { timestamps: true });


module.exports = mongoose.model('Candidate', candidateSchema);