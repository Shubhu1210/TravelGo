/* auth.js — authentication routes for register, login, logout, and /me */
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Helper: sign a JWT for a user id
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/register — create a new user account
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check for duplicate email
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already in use' });

    // Password is hashed automatically by the pre-save hook in User.js
    const user = new User({ name, email, password, role: role || 'user' });
    await user.save();

    return res.status(201).json({ message: 'Registration successful' });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ message: 'Registration failed' });
  }
});

// POST /api/auth/login — verify credentials and return JWT
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    // Use model's comparePassword method
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    const token = signToken(user._id);
    return res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Login failed' });
  }
});

// POST /api/auth/logout — client clears the token; server acknowledges
router.post('/logout', (req, res) => {
  // If using httpOnly cookies in the future, clear them here:
  // res.clearCookie('token');
  return res.json({ message: 'Logged out successfully' });
});

// GET /api/auth/me — return logged-in user info (protected)
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = req.user;
    return res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to get user' });
  }
});

// POST /api/auth/forgot-password — verify that email exists in the DB
// Returns a success flag so the frontend can show the "set new password" step
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'No account found with that email address.' });
    }
    // Do NOT send any actual email — just confirm the email is valid
    return res.json({ message: 'Email verified', userId: user._id });
  } catch (err) {
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
});

// POST /api/auth/reset-password — set a new password for a verified user
router.post('/reset-password', async (req, res) => {
  try {
    const { userId, newPassword } = req.body;
    if (!userId || !newPassword) {
      return res.status(400).json({ message: 'Missing required fields.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.password = newPassword; // pre-save hook in User.js will hash it
    await user.save();
    return res.json({ message: 'Password updated successfully!' });
  } catch (err) {
    return res.status(500).json({ message: 'Password reset failed.' });
  }
});

module.exports = router;