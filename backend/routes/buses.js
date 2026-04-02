/* buses.js — routes for searching, viewing, and managing buses */
const express = require('express');
const Bus = require('../models/Bus');
const Booking = require('../models/Booking');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

// Helper to generate seat map given rows and columns
function generateSeatMap(rows, columns) {
  const seatMap = [];
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let r = 1; r <= rows; r++) {
    for (let c = 0; c < columns; c++) {
      const seatNumber = `${r}${letters[c] || c}`;
      seatMap.push({ seatNumber, type: 'regular', isBooked: false });
    }
  }
  return seatMap;
}

// Search buses with filters
router.get('/search', async (req, res) => {
  try {
    const { from, to, date, minFare, maxFare, departureTimeStart, departureTimeEnd, arrivalTimeStart, arrivalTimeEnd, durationMin, durationMax, busType, amenities, operatorName, ratingMin, ac, sortBy } = req.query;
    let query = { isActive: true };
    if (from && from.toUpperCase() !== 'ANY') query.from = from;
    if (to && to.toUpperCase() !== 'ANY') query.to = to;
    if (busType) query.busType = busType;
    if (minFare || maxFare) query.fare = {};
    if (minFare) query.fare.$gte = Number(minFare);
    if (maxFare) query.fare.$lte = Number(maxFare);
    if (operatorName) query.operatorName = operatorName;
    if (ratingMin) query.rating = { $gte: Number(ratingMin) };
    if (ac === 'true') query.amenities = { $in: ['AC'] };
    if (ac === 'false') query.amenities = { $nin: ['AC'] };
    if (amenities) {
      const am = Array.isArray(amenities) ? amenities : amenities.split(',');
      query.amenities = { $all: am };
    }
    let buses = await Bus.find(query);
    // Time filters
    if (departureTimeStart || departureTimeEnd) {
      buses = buses.filter(b => {
        const dep = b.departureTime;
        if (departureTimeStart && dep < departureTimeStart) return false;
        if (departureTimeEnd && dep > departureTimeEnd) return false;
        return true;
      });
    }
    if (arrivalTimeStart || arrivalTimeEnd) {
      buses = buses.filter(b => {
        const arr = b.arrivalTime;
        if (arrivalTimeStart && arr < arrivalTimeStart) return false;
        if (arrivalTimeEnd && arr > arrivalTimeEnd) return false;
        return true;
      });
    }
    // Duration filter
    if (durationMin || durationMax) {
      buses = buses.filter(b => {
        const dur = parseFloat(b.duration);
        if (durationMin && dur < parseFloat(durationMin)) return false;
        if (durationMax && dur > parseFloat(durationMax)) return false;
        return true;
      });
    }
    if (sortBy) {
      if (sortBy === 'fare') buses.sort((a,b) => a.fare - b.fare);
      if (sortBy === 'duration') buses.sort((a,b) => parseFloat(a.duration) - parseFloat(b.duration));
      if (sortBy === 'departure') buses.sort((a,b) => a.departureTime.localeCompare(b.departureTime));
      if (sortBy === 'arrival') buses.sort((a,b) => a.arrivalTime.localeCompare(b.arrivalTime));
      if (sortBy === 'rating') buses.sort((a,b) => b.rating - a.rating);
    }
    
    // Seat availability overlay based on date
    const targetDate = date || req.query.departureDate;
    if (targetDate && buses.length > 0) {
      const busIds = buses.map(b => b._id);
      const bookings = await Booking.find({ 
        busId: { $in: busIds }, 
        journeyDate: targetDate, 
        bookingStatus: 'confirmed' 
      });

      buses = buses.map(bus => {
        const busObj = bus.toObject();
        const busBookings = bookings.filter(b => b.busId.toString() === bus._id.toString());
        const bookedSeats = busBookings.reduce((acc, b) => acc.concat(b.selectedSeats), []);
        
        if (busObj.seatLayout && busObj.seatLayout.seatMap) {
          busObj.seatLayout.seatMap.forEach(s => {
            if (bookedSeats.includes(s.seatNumber)) {
              s.isBooked = true;
            } else {
              s.isBooked = false; // Reset to false for this specific date
            }
          });
          busObj.availableSeats = busObj.seatLayout.seatMap.filter(s => !s.isBooked).length;
        }
        return busObj;
      });
    }

    return res.json(buses);
  } catch (err) {
    return res.status(500).json({ message: 'Search failed' });
  }
});

// Get single bus with full seat map
router.get('/:id', async (req, res) => {
  try {
    const foundBus = await Bus.findById(req.params.id);
    if (!foundBus) return res.status(404).json({ message: 'Bus not found' });

    let busObj = foundBus.toObject();
    const targetDate = req.query.date || req.query.departureDate;

    if (targetDate) {
      const bookings = await Booking.find({ 
        busId: foundBus._id, 
        journeyDate: targetDate, 
        bookingStatus: 'confirmed' 
      });
      const bookedSeats = bookings.reduce((acc, b) => acc.concat(b.selectedSeats), []);

      if (busObj.seatLayout && busObj.seatLayout.seatMap) {
        busObj.seatLayout.seatMap.forEach(s => {
          if (bookedSeats.includes(s.seatNumber)) {
            s.isBooked = true;
          } else {
            s.isBooked = false;
          }
        });
        busObj.availableSeats = busObj.seatLayout.seatMap.filter(s => !s.isBooked).length;
      }
    }

    return res.json(busObj);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to get bus' });
  }
});

// Add a new bus (admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const data = req.body;
    const rows = Number(data.seatLayout?.rows) || 10;
    const columns = Number(data.seatLayout?.columns) || 4;
    const seatMap = generateSeatMap(rows, columns);
    const bus = new Bus({
      busName: data.busName,
      busNumber: data.busNumber,
      busType: data.busType,
      from: data.from,
      to: data.to,
      departureTime: data.departureTime,
      arrivalTime: data.arrivalTime,
      duration: data.duration,
      totalSeats: seatMap.length,
      availableSeats: seatMap.length,
      fare: data.fare,
      amenities: data.amenities || [],
      seatLayout: { rows, columns, seatMap },
      operatorName: data.operatorName,
      rating: data.rating || 4.5,
      isActive: true
    });
    await bus.save();
    return res.json({ message: 'Bus added', bus });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to add bus' });
  }
});

// Update bus details (admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const updated = await Bus.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return res.json({ message: 'Updated', bus: updated });
  } catch (err) {
    return res.status(500).json({ message: 'Update failed' });
  }
});

// Delete a bus (admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Bus.findByIdAndUpdate(req.params.id, { isActive: false });
    return res.json({ message: 'Deleted' });
  } catch (err) {
    return res.status(500).json({ message: 'Delete failed' });
  }
});

module.exports = router;