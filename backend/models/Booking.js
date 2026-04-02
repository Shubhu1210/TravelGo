/* Booking.js — Mongoose schema for bookings */
const mongoose = require('mongoose');

const passengerSchema = new mongoose.Schema({
  name: String,
  age: Number,
  gender: String
}, { _id: false });

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  busId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus' },
  from: String,
  to: String,
  journeyDate: String,
  selectedSeats: [String],
  totalFare: Number,
  passengerDetails: [passengerSchema],
  boardingPoint: String,
  droppingPoint: String,
  bookingStatus: { type: String, enum: ['confirmed','cancelled'], default: 'confirmed' },
  bookingId: { type: String, unique: true },
  paymentId: String,
  orderId: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Booking', bookingSchema);