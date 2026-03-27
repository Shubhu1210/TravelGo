/* bookings.js — routes for creating and managing bookings */
const express = require('express');
const Booking = require('../models/Booking');
const Bus = require('../models/Bus');
const authMiddleware = require('../middleware/authMiddleware');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// Book seats (protected, updates seat availability)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { busId, journeyDate, selectedSeats, passengerDetails } = req.body;
    const bus = await Bus.findById(busId);
    if (!bus) return res.status(404).json({ message: 'Bus not found' });

    // Check seat availability
    const seatMap = bus.seatLayout.seatMap;
    for (const seat of selectedSeats) {
      const s = seatMap.find(x => x.seatNumber === seat);
      if (!s || s.isBooked) return res.status(400).json({ message: `Seat ${seat} not available` });
    }

    // Mark seats as booked
    for (const seat of selectedSeats) {
      const s = seatMap.find(x => x.seatNumber === seat);
      s.isBooked = true;
    }
    bus.availableSeats = bus.seatLayout.seatMap.filter(s => !s.isBooked).length;
    await bus.save();

    const totalFare = selectedSeats.length * bus.fare;
    const booking = new Booking({
      userId: req.user._id,
      busId,
      from: bus.from,
      to: bus.to,
      journeyDate,
      selectedSeats,
      totalFare,
      passengerDetails,
      bookingId: 'TG' + uuidv4().slice(0,8).toUpperCase()
    });
    await booking.save();
    return res.json({ message: 'Booked', booking });
  } catch (err) {
    return res.status(500).json({ message: 'Booking failed' });
  }
});

// Get current user's bookings (protected)
router.get('/my-bookings', authMiddleware, async (req, res) => {
  try {
    const allBookings = await Booking.find({ userId: req.user._id }).populate('busId');
    return res.json(allBookings);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to get bookings' });
  }
});

// Get single booking details
router.get('/:bookingId', authMiddleware, async (req, res) => {
  try {
    const booking = await Booking.findOne({ bookingId: req.params.bookingId }).populate('busId');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    return res.json(booking);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to get booking' });
  }
});

// Cancel a booking
router.put('/:bookingId/cancel', authMiddleware, async (req, res) => {
  try {
    const booking = await Booking.findOne({ bookingId: req.params.bookingId });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.bookingStatus === 'cancelled') return res.status(400).json({ message: 'Already cancelled' });

    // Free seats in bus
    const bus = await Bus.findById(booking.busId);
    for (const seat of booking.selectedSeats) {
      const s = bus.seatLayout.seatMap.find(x => x.seatNumber === seat);
      if (s) s.isBooked = false;
    }
    bus.availableSeats = bus.seatLayout.seatMap.filter(s => !s.isBooked).length;
    await bus.save();

    booking.bookingStatus = 'cancelled';
    await booking.save();
    return res.json({ message: 'Cancelled', booking });
  } catch (err) {
    return res.status(500).json({ message: 'Cancel failed' });
  }
});

module.exports = router;