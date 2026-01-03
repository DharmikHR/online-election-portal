// backend/models/User.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userSchema = new Schema({
    first_name: {
        type: String,
        required: true,
        trim: true
    },
    middle_name: {
        type: String,
        trim: true
    },
    last_name: {
        type: String,
        required: true,
        trim: true
    },
    gender: {
        type: String,
        required: true,
        enum: ['male', 'female', 'other'] // Restrict to these values
    },
    birth_date: {
        type: Date,
        required: true
    },
    address: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: true,
        unique: true, // Phone number must be unique
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true, // Email must be unique
        trim: true,
        lowercase: true // Store emails in lowercase for consistency
    },
    aadharno: {
        type: String,
        required: true,
        unique: true, // Aadhaar number must be unique
        trim: true
    },
    panno: {
        type: String,
        required: true,
        unique: true, // PAN number must be unique
        trim: true,
        uppercase: true // Store PAN in uppercase for consistency
    },
    password: {
        type: String,
        required: true // This will store the HASHED password
    },
    birth_place: {
        type: String,
        required: true,
        trim: true
    },
    nickname: {
        type: String,
        required: true,
        trim: true
    },
    role: { // NEW FIELD: Role for distinguishing users (citizen/admin)
        type: String,
        enum: ['citizen'], // Only 'citizen' or 'admin' allowed
        default: 'citizen', // Default role for new registrations
        required: true
    },
    // Add inside the schema definition
    voteFailedAttempts: { type: Number, default: 0 },
    voteLockUntil: { type: Date, default: null }

}, {
    timestamps: true // Adds createdAt and updatedAt fields automatically
});

module.exports = mongoose.model('User', userSchema); // Model name 'User'