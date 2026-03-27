/*schema for buses and seat layout */
const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema({
  seatNumber: String,
  type: String,
  isBooked: { type: Boolean, default: false }
}, { _id: false });

const seatLayoutSchema = new mongoose.Schema({
  rows: Number,
  columns: Number,
  seatMap: [seatSchema]
}, { _id: false });

const busSchema = new mongoose.Schema({
  busName: String,
  busNumber: String,
  busType: String,
  from: String,
  to: String,
  departureTime: String,
  arrivalTime: String,
  duration: String,
  totalSeats: Number,
  availableSeats: Number,
  fare: Number,
  amenities: [String],
  seatLayout: seatLayoutSchema,
  operatorName: String,
  rating: Number,
  isActive: { type: Boolean, default: true }
});

module.exports = mongoose.model('Bus', busSchema);