// backend/routes/auth.js (UPDATED for separate models)

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

// IMPORTANT: Import BOTH models
const User = require('../models/User'); // For citizens (maps to 'users' collection)
const Admin = require('../models/Admin'); // For administrators (maps to 'Admin' collection)
const PendingUser = require('../models/PendingUser');
const requireAuth = require('../middlewares/requireAuth');

router.post('/register', async (req, res) => {
    const {
        first_name, middle_name, last_name, gender, birth_date, address, phone,
        email, aadharno, panno, password, birth_place, nickname
    } = req.body;

    try {
        // Step 1: Check if user is already registered in the main Users or Admin collections
        let userExists = await User.findOne({ $or: [{ email }, { phone }, { aadharno }, { panno }] });
        if (userExists) {
            return res.status(400).json({ success: false, message: 'This user is already registered.' });
        }
        let adminExists = await Admin.findOne({ $or: [{ email }, { phone }, { aadharno }, { panno }] });
        if (adminExists) {
            return res.status(400).json({ success: false, message: 'This identifier is already in use by an Administrator.' });
        }

        // Step 2: Check if there's already a pending request with these details
        let pendingExists = await PendingUser.findOne({ $or: [{ email }, { phone }, { aadharno }, { panno }] });
        if (pendingExists) {
            return res.status(400).json({ success: false, message: 'A registration request with these details is already pending approval.' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 2. NEW LOGIC: Create a new PendingUser instead of a User
        const newPendingUser = new PendingUser({
            first_name, middle_name, last_name, gender, birth_date, address, phone,
            email, aadharno, panno, password: hashedPassword, birth_place, nickname
        });

        await newPendingUser.save();

        // 3. Send a new success message to the user
        res.status(201).json({ success: true, message: 'Request submitted successfully! Your registration is pending admin approval.' });

    } catch (err) {
        console.error('Error during user registration:', err.message);
        if (err.name === 'ValidationError') {
            const errors = Object.values(err.errors).map(el => el.message);
            return res.status(400).json({ success: false, message: errors.join(', ') });
        }
        res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
    }
});

// @route   POST /api/auth/login/citizen
// @desc    Authenticate Citizen
// @access  Public

let otpStore = {}; // { userId: { otp, expires } }

// Send OTP helper
// Send OTP helper (safe in dev: won't crash on missing creds)
const sendOTP = async (email, otp) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('[auth] EMAIL_USER/PASS not set; skipping email. OTP:', otp, 'recipient:', email);
    return;
  }
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Your Login OTP',
      text: `Your OTP is: ${otp}. It will expire in 5 minutes.`
    });
  } catch (err) {
    console.warn('[auth] sendOTP failed:', err.message, 'OTP:', otp, 'recipient:', email);
  }
};






router.post('/login/citizen', async (req, res) => {
  const { identifier } = req.body; // password not needed for OTP flow
  try {
    const id = (identifier || '').trim();
    const user = await User.findOne({
      $or: [{ email: id.toLowerCase() }, { panno: id.toUpperCase() }]
    });

    if (!user) return res.status(400).json({ success: false, message: 'User not found' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore[user.id] = { otp, expires: Date.now() + 60 * 60 * 1000 };

    await sendOTP(user.email, otp);
    console.log(`[OTP] user=${user._id} otp=${otp}`);

    // Do NOT create token/cookie in step 1
    return res.json({ success: true, message: 'OTP sent', userId: user._id });
  } catch (err) {
    console.error('Error during citizen login:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.post('/login/citizen/verify-otp', async (req, res) => {
  const { userId, otp } = req.body;

  try {
    const record = otpStore[userId];
    if (!record) return res.status(400).json({ success: false, message: 'No OTP request found' });

    if (Date.now() > record.expires) {
      delete otpStore[userId];
      return res.status(400).json({ success: false, message: 'OTP expired' });
    }

    if (record.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(400).json({ success: false, message: 'User not found' });

    delete otpStore[userId]; // clear OTP on success

    if (!process.env.JWT_SECRET) {
      console.error('[auth] Missing JWT_SECRET');
      return res.status(500).json({ success: false, message: 'Server misconfiguration (JWT).' });
    }

    const payload = { user: { id: user.id, role: user.role, name: user.first_name } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

    // Set cookie BEFORE sending JSON
    res.cookie('token', token, {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === 'development' ? 'lax' : 'none',
      secure: process.env.NODE_ENV !== 'development',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.json({ success: true, message: 'Login successful!', token, role: user.role, name: user.first_name });
  } catch (err) {
    console.error('Error verifying OTP:', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});







// @route   POST /api/auth/login/admin
// @desc    Authenticate Administrator
// @access  Public
router.post('/login/admin', async (req, res) => {
  const { identifier, password } = req.body;

  try {
    const id = (identifier || '').trim();
    const admin = await Admin.findOne({
      $or: [{ email: id.toLowerCase() }, { panno: id.toUpperCase() }]
    }).select('+password');

    if (!admin) return res.status(400).json({ success: false, message: 'Invalid Credentials or Not an Administrator.' });

    const ok = await bcrypt.compare(password || '', admin.password || '');
    if (!ok) return res.status(400).json({ success: false, message: 'Invalid Credentials.' });

    if (!process.env.JWT_SECRET) {
      console.error('[auth] Missing JWT_SECRET');
      return res.status(500).json({ success: false, message: 'Server misconfiguration (JWT).' });
    }

    const payload = { user: { id: admin.id, role: 'admin', name: admin.first_name } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === 'development' ? 'lax' : 'none',
      secure: process.env.NODE_ENV !== 'development',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.json({ success: true, message: 'Admin Login successful!', token, role: 'admin', name: admin.first_name });
  } catch (err) {
    console.error('Error during admin login:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.get('/vote-status', requireAuth, async (req, res) => {
  const user = await User.findById(req.user._id).select('voteFailedAttempts voteLockUntil');
  if (!user) return res.status(401).json({ message: 'Not authenticated' });

  const now = new Date();
  const locked = user.voteLockUntil && user.voteLockUntil > now;
  const attemptsLeft = Math.max(0, 3 - (user.voteFailedAttempts || 0));

  res.json({
    locked,
    lockUntil: user.voteLockUntil || null,
    attemptsLeft
  });
});

// POST /api/auth/verify-vote  body: { password }
// -> 200 { ok:true } on success
// -> 401 { ok:false, attemptsLeft } on wrong password
// -> 423 { ok:false, locked:true, lockUntil } when locked
router.post('/verify-vote', requireAuth, async (req, res) => {
  const { password } = req.body || {};
  if (!password) return res.status(400).json({ message: 'Password is required' });

  const user = await User.findById(req.user._id).select('+password voteFailedAttempts voteLockUntil email');
  if (!user) return res.status(401).json({ message: 'Not authenticated' });

  const now = new Date();
  // still locked?
  if (user.voteLockUntil && user.voteLockUntil > now) {
    return res.status(423).json({
      ok: false,
      locked: true,
      lockUntil: user.voteLockUntil
    });
  }

  // compare password
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    user.voteFailedAttempts = (user.voteFailedAttempts || 0) + 1;

    if (user.voteFailedAttempts >= 3) {
      // lock for 24 hours
      const lockFor24h = new Date(Date.now() + 24 * 60 * 60 * 1000);
      user.voteLockUntil = lockFor24h;
      await user.save();
      return res.status(423).json({
        ok: false,
        locked: true,
        lockUntil: user.voteLockUntil,
        message: 'Locked for 24 hours due to 3 failed attempts.'
      });
    }

    await user.save();
    return res.status(401).json({
      ok: false,
      attemptsLeft: Math.max(0, 3 - user.voteFailedAttempts),
      message: 'Incorrect password, please try again.'
    });
  }

  // success: reset counters
  user.voteFailedAttempts = 0;
  user.voteLockUntil = null;
  await user.save();

  return res.json({ ok: true });
});



module.exports = router;