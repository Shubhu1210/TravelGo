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
  bookingStatus: { type: String, enum: ['confirmed','cancelled'], default: 'confirmed' },
  bookingId: { type: String, unique: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Booking', bookingSchema);