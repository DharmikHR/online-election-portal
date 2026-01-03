const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// This schema is identical to User.js
const pendingUserSchema = new Schema({
    first_name: { type: String, required: true, trim: true },
    middle_name: { type: String, trim: true },
    last_name: { type: String, required: true, trim: true },
    gender: { type: String, required: true, enum: ['male', 'female', 'other'] },
    birth_date: { type: Date, required: true },
    address: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    aadharno: { type: String, required: true, unique: true, trim: true },
    panno: { type: String, required: true, unique: true, trim: true, uppercase: true },
    password: { type: String, required: true }, // This will still store the HASHED password
    birth_place: { type: String, required: true, trim: true },
    nickname: { type: String, required: true, trim: true },
    role: { type: String, enum: ['citizen'], default: 'citizen', required: true }
}, {
    timestamps: true // Adds createdAt and updatedAt fields
});

// We'll name the model 'PendingUser'
module.exports = mongoose.model('PendingUser', pendingUserSchema);