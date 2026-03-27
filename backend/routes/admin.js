/* admin.js — admin-only routes to view all bookings and buses */
const express = require('express');
const Booking = require('../models/Booking');
const Bus = require('../models/Bus');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

// View all bookings (admin only)
router.get('/bookings', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const allBookings = await Booking.find().populate('busId').populate('userId');
    return res.json(allBookings);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to get bookings' });
  }
});

// View all buses (admin only)
router.get('/buses', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const allBuses = await Bus.find();
    return res.json(allBuses);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to get buses' });
  }
});

module.exports = router;