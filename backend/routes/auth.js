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

module.exports = router;