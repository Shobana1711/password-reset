const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

const router = express.Router();

// Helper: SHA-256 hash of the raw token (what we store in the DB)
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

/* ---------- Basic register / login (needed to test the reset flow) ---------- */

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (await User.findOne({ email })) {
      return res.status(400).json({ message: 'Email already registered' });
    }
    await User.create({ name, email, password });
    res.status(201).json({ message: 'Registered successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ---------- Password reset flow ---------- */

// STEP 1: User submits email -> check user -> generate token -> store -> email link
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    // Requirement: if user is not present, send an error message
    if (!user) {
      return res.status(404).json({ message: 'No user found with this email' });
    }

    // Generate random string; store only its hash + expiry time
    const rawToken = crypto.randomBytes(32).toString('hex');
    const expiryMinutes = Number(process.env.RESET_TOKEN_EXPIRY_MINUTES) || 15;
    user.resetPasswordToken = hashToken(rawToken);
    user.resetPasswordExpires = Date.now() + expiryMinutes * 60 * 1000;
    await user.save({ validateBeforeSave: false });

    const resetLink = `${process.env.CLIENT_URL}/reset-password/${rawToken}`;
    if (process.env.USE_ETHEREAL === 'true') console.log('Reset link:', resetLink);

    try {
      await sendEmail({
        to: user.email,
        subject: 'Password Reset Request',
        html: `
          <h3>Hello ${user.name},</h3>
          <p>Click the button below to reset your password. This link is valid for ${expiryMinutes} minutes.</p>
          <p><a href="${resetLink}" style="background:#0d6efd;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;">Reset Password</a></p>
          <p>Or copy this link: ${resetLink}</p>
          <p>If you did not request this, please ignore this email.</p>`,
      });
    } catch (mailErr) {
      // Print the real SMTP error in the backend terminal for debugging
      console.error('Email send failed:', mailErr.code, mailErr.message);
      // Roll back the token if the email could not be sent
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;
      await user.save({ validateBeforeSave: false });

      // Friendly hint while developing; generic message in production
      const hints = {
        EAUTH: 'Email login failed. Check SMTP_USER and the Gmail App Password in backend/.env',
        ECONNECTION: 'Cannot connect to the mail server. Check SMTP_HOST / SMTP_PORT and your internet',
        ETIMEDOUT: 'Mail server timed out. Check your internet / firewall',
        EENVELOPE: 'Invalid sender or receiver address. Check MAIL_FROM in backend/.env',
      };
      const isDev = process.env.NODE_ENV !== 'production';
      const message = isDev
        ? hints[mailErr.code] || `Email error: ${mailErr.message}`
        : 'Email could not be sent. Try again later.';
      return res.status(500).json({ message });
    }

    res.json({ message: 'Password reset link sent to your email' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// STEP 2: User opens the link -> verify the random string (and expiry)
router.get('/reset-password/:token', async (req, res) => {
  try {
    const user = await User.findOne({ resetPasswordToken: hashToken(req.params.token) });

    if (!user) {
      return res.status(400).json({ code: 'INVALID', message: 'Invalid reset link' });
    }
    if (user.resetPasswordExpires < Date.now()) {
      return res.status(400).json({ code: 'EXPIRED', message: 'This reset link has expired. Please request a new one.' });
    }
    res.json({ message: 'Token is valid' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// STEP 3: User submits new password -> re-verify -> save -> clear the random string
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const user = await User.findOne({ resetPasswordToken: hashToken(req.params.token) });

    if (!user) {
      return res.status(400).json({ code: 'INVALID', message: 'Invalid reset link' });
    }
    if (user.resetPasswordExpires < Date.now()) {
      return res.status(400).json({ code: 'EXPIRED', message: 'This reset link has expired. Please request a new one.' });
    }

    user.password = password; // hashed by the pre-save hook
    user.resetPasswordToken = null; // clear random string so the link is single-use
    user.resetPasswordExpires = null;
    await user.save();

    res.json({ message: 'Password updated successfully. You can now log in.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
