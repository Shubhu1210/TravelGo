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
  busName: { type: String, default: 'Unnamed Bus' },
  busNumber: { type: String, default: 'TG-0000' },
  busType: { type: String, default: 'Seater' },
  from: { type: String, default: 'N/A' },
  to: { type: String, default: 'N/A' },
  departureTime: { type: String, default: '12:00 PM' },
  arrivalTime: { type: String, default: '06:00 AM' },
  duration: String,
  totalSeats: { type: Number, default: 40 },
  availableSeats: { type: Number, default: 40 },
  fare: { type: Number, default: 0 },
  amenities: { type: [String], default: [] },
  seatLayout: seatLayoutSchema,
  operatorName: { type: String, default: 'Premium Travels' },
  rating: { type: Number, default: 4.5 },
  originalPrice: Number,
  discountedPrice: Number,
  travelDate: String,
  routeCode: String,
  isActive: { type: Boolean, default: true }
});

module.exports = mongoose.model('Bus', busSchema);