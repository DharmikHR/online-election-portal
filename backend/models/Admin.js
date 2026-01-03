// backend/models/Admin.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const adminSchema = new Schema({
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
        enum: ['male', 'female', 'other']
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
    phone: { // Admins might have unique phones/emails for login
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: { // Admins might primarily log in by email
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    aadharno: { // Optional for admin, or if admins also have Aadhaar
        type: String,
        unique: true, // Unique if present
        trim: true
    },
    panno: { // Optional for admin, or if admins also have PAN
        type: String,
        unique: true, // Unique if present
        trim: true,
        uppercase: true
    },
    password: { // This will store the HASHED password
        type: String,
        required: true
    },
    birth_place: {
        type: String,
        trim: true
    },
    nickname: {
        type: String,
        trim: true
    },
    // No 'role' field needed here, as the collection itself signifies the role
    // You can add admin-specific fields if needed, e.g., 'privileges', 'lastLogin'
}, {
    timestamps: true,
    collection: 'Admin' // <-- IMPORTANT: Explicitly set collection name to 'Admin' (singular, as in your screenshot)
});

module.exports = mongoose.model('Admin', adminSchema);