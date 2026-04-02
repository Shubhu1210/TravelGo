/* bookings.js — routes for creating and managing bookings */
const express = require('express');
const Booking = require('../models/Booking');
const Bus = require('../models/Bus');
const authMiddleware = require('../middleware/authMiddleware');
const { v4: uuidv4 } = require('uuid');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const router = express.Router();

// Initialize Razorpay instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ─── RAZORPAY: Create Order ───────────────────────────────────────────────────
// Called before opening the Razorpay modal. Creates an order with the total
// amount so Razorpay can track it. Returns the orderId to the frontend.
router.post('/create-order', authMiddleware, async (req, res) => {
  try {
    const { busId, selectedSeats } = req.body;

    const bus = await Bus.findById(busId);
    if (!bus) return res.status(404).json({ message: 'Bus not found' });

    const baseFare = selectedSeats.length * bus.fare;
    const taxes = Math.round(baseFare * 0.05);   // 5% GST
    const convFee = selectedSeats.length > 0 ? 50 : 0;
    const totalAmount = baseFare + taxes + convFee;

    // Razorpay amounts are in paise (smallest currency unit), so multiply by 100
    const order = await razorpay.orders.create({
      amount: totalAmount * 100,
      currency: 'INR',
      receipt: 'TG_' + uuidv4().slice(0, 8).toUpperCase(),
      notes: {
        busId,
        seats: selectedSeats.join(','),
      },
    });

    return res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error('Razorpay order creation failed:', err);
    return res.status(500).json({ message: 'Could not create payment order' });
  }
});

// ─── RAZORPAY: Verify Payment & Create Booking ───────────────────────────────
// After the Razorpay modal closes with a successful payment, the frontend sends
// the payment details here.  We verify the HMAC-SHA256 signature to ensure
// payment authenticity before creating the booking record.
router.post('/verify-payment', authMiddleware, async (req, res) => {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      bookingPayload,  // { busId, journeyDate, selectedSeats, boardingPoint, droppingPoint, passengerDetails }
    } = req.body;

    // Signature verification: HMAC-SHA256 of "orderId|paymentId" using key secret
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: 'Payment verification failed. Invalid signature.' });
    }

    // Payment is genuine — now create the booking
    const { busId, journeyDate, selectedSeats, boardingPoint, droppingPoint, passengerDetails } = bookingPayload;

    const bus = await Bus.findById(busId);
    if (!bus) return res.status(404).json({ message: 'Bus not found' });

    // Double-check seat availability (race condition protection)
    const existingBookings = await Booking.find({
      busId,
      journeyDate,
      bookingStatus: 'confirmed',
    });
    const bookedSeats = existingBookings.reduce((acc, b) => acc.concat(b.selectedSeats), []);
    for (const seat of selectedSeats) {
      if (bookedSeats.includes(seat)) {
        return res.status(400).json({ message: `Seat ${seat} was just booked by someone else. Please select a different seat.` });
      }
    }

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
      boardingPoint,
      droppingPoint,
      bookingId: 'TG' + uuidv4().slice(0, 8).toUpperCase(),
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
    });

    await booking.save();
    return res.json({ message: 'Payment verified and booking confirmed!', booking });
  } catch (err) {
    console.error('Payment verification error:', err);
    return res.status(500).json({ message: 'Payment verification failed' });
  }
});

// ─── Book seats directly (fallback / round-trip outbound leg) ────────────────
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { busId, journeyDate, selectedSeats, passengerDetails, boardingPoint, droppingPoint } = req.body;
    const bus = await Bus.findById(busId);
    if (!bus) return res.status(404).json({ message: 'Bus not found' });

    // Check seat availability from existing bookings for this date
    const existingBookings = await Booking.find({
      busId,
      journeyDate,
      bookingStatus: 'confirmed',
    });
    const bookedSeats = existingBookings.reduce((acc, b) => acc.concat(b.selectedSeats), []);

    for (const seat of selectedSeats) {
      if (bookedSeats.includes(seat)) {
        return res.status(400).json({ message: `Seat ${seat} is already booked for ${journeyDate}` });
      }
      const s = bus.seatLayout.seatMap.find(x => x.seatNumber === seat);
      if (!s) return res.status(400).json({ message: `Seat ${seat} does not exist in this bus` });
    }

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
      boardingPoint,
      droppingPoint,
      bookingId: 'TG' + uuidv4().slice(0, 8).toUpperCase(),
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

    booking.bookingStatus = 'cancelled';
    await booking.save();
    return res.json({ message: 'Cancelled', booking });
  } catch (err) {
    return res.status(500).json({ message: 'Cancel failed' });
  }
});

module.exports = router;