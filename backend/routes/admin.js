/* admin.js — routes for dashboard stats, bus management, bookings, and users */
const express = require('express');
const Booking = require('../models/Booking');
const Bus = require('../models/Bus');
const User = require('../models/User');
const Contact = require('../models/Contact');
const adminKeyMiddleware = require('../middleware/adminKeyMiddleware');

const router = express.Router();

// Apply adminKeyMiddleware to all routes in this file
router.use(adminKeyMiddleware);

// GET /api/admin/stats — dashboard summary numbers
router.get('/stats', async (req, res) => {
  try {
    const totalBuses = await Bus.countDocuments({ isActive: true });
    const totalBookings = await Booking.countDocuments();
    const totalUsers = await User.countDocuments();
    const bookings = await Booking.find();
    const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalFare || 0), 0);
    
    return res.json({ totalBuses, totalBookings, totalUsers, totalRevenue });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch stats' });
  }
});

// GET /api/admin/buses — list all active buses (with pagination and search)
router.get('/buses', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    // Build search query (only for active buses)
    let query = { isActive: true };
    if (search) {
      query.$or = [
        { operatorName: { $regex: search, $options: 'i' } },
        { from: { $regex: search, $options: 'i' } },
        { to: { $regex: search, $options: 'i' } }
      ];
    }

    const totalCount = await Bus.countDocuments(query);
    const buses = await Bus.find(query)
      .sort({ _id: -1 })
      .skip(skip)
      .limit(limit);

    return res.json({
      buses,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
      currentPage: page
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch buses' });
  }
});

// POST /api/admin/buses — create new bus
router.post('/buses', async (req, res) => {
  try {
    const bus = new Bus(req.body);
    await bus.save();
    return res.status(201).json({ message: 'Bus added successfully', bus });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to add bus' });
  }
});

// PUT /api/admin/buses/:id — update bus
router.put('/buses/:id', async (req, res) => {
  try {
    const bus = await Bus.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return res.json({ message: 'Bus updated successfully', bus });
  } catch (error) {
    return res.status(500).json({ message: 'Update failed' });
  }
});

// DELETE /api/admin/buses/:id — soft delete bus
router.delete('/buses/:id', async (req, res) => {
  try {
    await Bus.findByIdAndUpdate(req.params.id, { isActive: false });
    return res.json({ message: 'Bus deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Delete failed' });
  }
});

// PUT /api/admin/buses/:id/prices — update original and discounted prices
router.put('/buses/:id/prices', async (req, res) => {
  try {
    const { originalPrice, discountedPrice } = req.body;
    const bus = await Bus.findByIdAndUpdate(
      req.params.id, 
      { originalPrice, discountedPrice, fare: discountedPrice }, 
      { new: true }
    );
    return res.json({ message: 'Prices updated', bus });
  } catch (error) {
    return res.status(500).json({ message: 'Price update failed' });
  }
});

// GET /api/admin/bookings — list all bookings (with pagination and search)
router.get('/bookings', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const search = req.query.search || '';
    const status = req.query.status || 'all';
    const skip = (page - 1) * limit;

    let query = {};
    if (status !== 'all') {
      query.bookingStatus = status;
    }

    if (search) {
      // Find matching user IDs first to allow searching by user name
      const matchingUsers = await User.find({ name: { $regex: search, $options: 'i' } }).select('_id');
      const userIds = matchingUsers.map(u => u._id);

      query.$or = [
        { bookingId: { $regex: search, $options: 'i' } },
        { userId: { $in: userIds } }
      ];
    }

    const totalCount = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate('userId', 'name email role')
      .populate('busId', 'operatorName busNumber busType')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.json({
      bookings,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
      currentPage: page
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch bookings' });
  }
});

// PATCH /api/admin/bookings/:id/status — update booking status
router.patch('/bookings/:id/status', async (req, res) => {
  try {
    const { bookingStatus } = req.body;
    const booking = await Booking.findByIdAndUpdate(req.params.id, { bookingStatus }, { new: true });
    return res.json({ message: 'Status updated', booking });
  } catch (error) {
    return res.status(500).json({ message: 'Status update failed' });
  }
});

// GET /api/admin/users — list all users (with pagination and search)
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const totalCount = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Add booking count for each user
    for (let u of users) {
      u.totalBookings = await Booking.countDocuments({ userId: u._id });
    }

    return res.json({
      users,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
      currentPage: page
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch users' });
  }
});

// DELETE /api/admin/users/:id — delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Deletes user but leaves bookings intact (Option A)
    await User.findByIdAndDelete(req.params.id);
    
    return res.json({ message: 'User deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Delete failed' });
  }
});

// PATCH /api/admin/users/:id/role — toggle user role
router.patch('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    return res.json({ message: 'Role updated', user });
  } catch (error) {
    return res.status(500).json({ message: 'Role update failed' });
  }
});

// GET /api/admin/cities — fetch unique cities for dropdowns
router.get('/cities', async (req, res) => {
  try {
    const fromCities = await Bus.distinct('from');
    const toCities = await Bus.distinct('to');
    const uniqueCities = [...new Set([...fromCities, ...toCities])].sort();
    return res.json(uniqueCities);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch cities' });
  }
});

// GET /api/admin/contacts — list all contact enquiries (with pagination and search)
router.get('/contacts', async (req, res) => {
  try {
    const page   = parseInt(req.query.page)  || 1;
    const limit  = parseInt(req.query.limit) || 20;
    const search = req.query.search || '';
    const status = req.query.status || 'all';
    const skip   = (page - 1) * limit;

    let query = {};
    if (status !== 'all') query.status = status;
    if (search) {
      query.$or = [
        { name:    { $regex: search, $options: 'i' } },
        { email:   { $regex: search, $options: 'i' } },
        { subject: { $regex: search, $options: 'i' } },
      ];
    }

    const totalCount = await Contact.countDocuments(query);
    const contacts   = await Contact.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.json({
      contacts,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
      currentPage: page,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch contacts' });
  }
});

// PATCH /api/admin/contacts/:id/status — update enquiry status
router.patch('/contacts/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const contact = await Contact.findByIdAndUpdate(req.params.id, { status }, { new: true });
    return res.json({ message: 'Status updated', contact });
  } catch (error) {
    return res.status(500).json({ message: 'Status update failed' });
  }
});

// DELETE /api/admin/contacts/:id — delete an enquiry
router.delete('/contacts/:id', async (req, res) => {
  try {
    await Contact.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Enquiry deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Delete failed' });
  }
});

module.exports = router;