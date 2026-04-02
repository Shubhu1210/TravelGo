/* server.js — starts Express server and connects to MongoDB */
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');

dotenv.config();
const app = express();
app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'], credentials: true }));
app.use(express.json());
app.use(cookieParser());

const authRoutes    = require('./routes/auth');
const busRoutes     = require('./routes/buses');
const bookingRoutes = require('./routes/bookings');
const adminRoutes   = require('./routes/admin');
const contactRoutes = require('./routes/contact');

app.use('/api/auth',     authRoutes);
app.use('/api/buses',    busRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin',    adminRoutes);
app.use('/api/contact',  contactRoutes);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
    app.listen(PORT, '0.0.0.0', () => console.log('Server running on port', PORT));
  } catch (err) {
    console.error('Failed to start server', err);
  }
}

startServer();