const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Bus = require('./models/Bus');
const Booking = require('./models/Booking');

dotenv.config();

async function seedBookings() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to Database. Starting bookings seed operation...');

    // Clear existing bookings
    await Booking.deleteMany({});
    console.log('Cleared existing bookings.');

    // Get all users (so whoever the user logs in as, they have the bookings)
    const users = await User.find({});
    if (users.length === 0) {
      console.log('No users found. Please register a user first.');
      process.exit(0);
    }

    // Get some realistic buses
    const upcomingBus = await Bus.findOne({ from: 'Delhi', to: 'Jaipur', busType: 'Sleeper' }) || await Bus.findOne();
    const completedBus = await Bus.findOne({ from: 'Mumbai', to: 'Goa', busType: 'Sleeper' }) || await Bus.findOne();
    const cancelledBus = await Bus.findOne({ from: 'Bangalore', to: 'Chennai' }) || await Bus.findOne();

    if (!upcomingBus) {
      console.log('No buses found in DB. Please run seedAllRoutes.js first.');
      process.exit(0);
    }

    const today = new Date();
    
    const upcomingDate = new Date(today);
    upcomingDate.setDate(today.getDate() + 5);

    const completedDate = new Date(today);
    completedDate.setDate(today.getDate() - 10);

    const cancelledDate = new Date(today);
    cancelledDate.setDate(today.getDate() + 2);

    const basePassenger = { name: "Rahul Sharma", age: 24, gender: "Male" };

    const bookingsToInsert = [];

    let bookingCounter = 1000;

    for (const user of users) {
      bookingsToInsert.push({
        userId: user._id,
        busId: upcomingBus._id,
        from: upcomingBus.from,
        to: upcomingBus.to,
        journeyDate: upcomingDate.toISOString().slice(0, 10),
        selectedSeats: ['1A'],
        totalFare: upcomingBus.fare + 50,
        passengerDetails: [basePassenger],
        bookingStatus: 'confirmed',
        bookingId: `TG-${Date.now().toString().slice(-6)}-${bookingCounter++}`
      });

      bookingsToInsert.push({
        userId: user._id,
        busId: completedBus._id,
        from: completedBus.from,
        to: completedBus.to,
        journeyDate: completedDate.toISOString().slice(0, 10),
        selectedSeats: ['2B', '2C'],
        totalFare: (completedBus.fare * 2) + 100,
        passengerDetails: [
           basePassenger, 
           { name: "Priya Sharma", age: 23, gender: "Female" }
        ],
        bookingStatus: 'confirmed',
        bookingId: `TG-${Date.now().toString().slice(-6)}-${bookingCounter++}`
      });

      bookingsToInsert.push({
        userId: user._id,
        busId: cancelledBus._id,
        from: cancelledBus.from,
        to: cancelledBus.to,
        journeyDate: cancelledDate.toISOString().slice(0, 10),
        selectedSeats: ['5D'],
        totalFare: cancelledBus.fare + 50,
        passengerDetails: [basePassenger],
        bookingStatus: 'cancelled',
        bookingId: `TG-${Date.now().toString().slice(-6)}-${bookingCounter++}`
      });
    }

    await Booking.insertMany(bookingsToInsert);
    console.log(`Successfully seeded ${bookingsToInsert.length} bookings for ${users.length} users!`);

    process.exit(0);
  } catch (err) {
    console.error('Error seeding bookings:', err);
    process.exit(1);
  }
}

seedBookings();
