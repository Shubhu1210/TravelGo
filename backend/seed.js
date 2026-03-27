/* seed.js — seeds the database with initial admin, user, and buses */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Bus = require('./models/Bus');

dotenv.config();

async function generateSeatMap(rows, columns) {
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

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB for seeding');

    await User.deleteMany({});
    await Bus.deleteMany({});

    const adminPass = await bcrypt.hash('admin123', 10);
    const userPass = await bcrypt.hash('user123', 10);

    const admin = new User({ name: 'Admin', email: 'admin@travelgo.com', password: adminPass, role: 'admin' });
    const user = new User({ name: 'User', email: 'user@travelgo.com', password: userPass, role: 'user' });
    await admin.save();
    await user.save();

    const sampleBuses = [
      // Delhi → Mumbai
      { busName: 'Delhi Express', busNumber: 'TG2001', busType: 'Sleeper', from: 'Delhi', to: 'Mumbai', departureTime: '18:00', arrivalTime: '06:00', duration: '12', fare: 1200, amenities: ['AC', 'WiFi'], operatorName: 'SpeedLine' },
      { busName: 'Royal Delhi', busNumber: 'TG2002', busType: 'Seater', from: 'Delhi', to: 'Mumbai', departureTime: '06:00', arrivalTime: '18:00', duration: '12', fare: 1400, amenities: ['AC', 'TV'], operatorName: 'Royal Transit' },
      { busName: 'Mumbai Superfast', busNumber: 'TG2003', busType: 'Semi-Sleeper', from: 'Delhi', to: 'Mumbai', departureTime: '07:30', arrivalTime: '19:30', duration: '12', fare: 1100, amenities: ['AC', 'Charging Point'], operatorName: 'GoBus' },
      { busName: 'Skyline Cruiser', busNumber: 'TG2004', busType: 'Sleeper', from: 'Delhi', to: 'Mumbai', departureTime: '20:00', arrivalTime: '08:00', duration: '12', fare: 1300, amenities: ['AC', 'Snacks'], operatorName: 'Skyline' },
      { busName: 'Premium Jet', busNumber: 'TG2005', busType: 'Sleeper', from: 'Delhi', to: 'Mumbai', departureTime: '21:00', arrivalTime: '09:00', duration: '12', fare: 1250, amenities: ['AC', 'WiFi', 'Blankets'], operatorName: 'JetLine' },

      // Bangalore → Chennai
      { busName: 'Bengaluru Express', busNumber: 'TG3001', busType: 'Seater', from: 'Bangalore', to: 'Chennai', departureTime: '07:00', arrivalTime: '13:00', duration: '6', fare: 600, amenities: ['AC', 'WiFi'], operatorName: 'MetroTrans' },
      { busName: 'Chennai Comfort', busNumber: 'TG3002', busType: 'Semi-Sleeper', from: 'Bangalore', to: 'Chennai', departureTime: '08:00', arrivalTime: '14:00', duration: '6', fare: 550, amenities: ['AC', 'Snacks'], operatorName: 'ComfortBus' },
      { busName: 'SouthLink', busNumber: 'TG3003', busType: 'Sleeper', from: 'Bangalore', to: 'Chennai', departureTime: '09:30', arrivalTime: '15:30', duration: '6', fare: 650, amenities: ['AC', 'Charging Point'], operatorName: 'SouthLink' },
      { busName: 'FastTrack', busNumber: 'TG3004', busType: 'Sleeper', from: 'Bangalore', to: 'Chennai', departureTime: '18:00', arrivalTime: '00:00', duration: '6', fare: 620, amenities: ['AC', 'Blankets'], operatorName: 'FastTrack' },
      { busName: 'RoadRunner', busNumber: 'TG3005', busType: 'Seater', from: 'Bangalore', to: 'Chennai', departureTime: '12:00', arrivalTime: '18:00', duration: '6', fare: 580, amenities: ['AC', 'TV'], operatorName: 'RoadRunner' },

      // Kolkata → Mumbai
      { busName: 'Kolkata Runner', busNumber: 'TG4001', busType: 'Sleeper', from: 'Kolkata', to: 'Mumbai', departureTime: '20:00', arrivalTime: '10:00', duration: '14', fare: 1500, amenities: ['AC', 'WiFi'], operatorName: 'EastWest Travel' },
      { busName: 'Mumbai Star', busNumber: 'TG4002', busType: 'Sleeper', from: 'Kolkata', to: 'Mumbai', departureTime: '22:00', arrivalTime: '12:00', duration: '14', fare: 1450, amenities: ['AC', 'Meals'], operatorName: 'StarLine' },
      { busName: 'City Connect', busNumber: 'TG4003', busType: 'Seater', from: 'Kolkata', to: 'Mumbai', departureTime: '06:00', arrivalTime: '20:00', duration: '14', fare: 1350, amenities: ['AC', 'Charging Point'], operatorName: 'City Connect' },
      { busName: 'MegaRide', busNumber: 'TG4004', busType: 'Semi-Sleeper', from: 'Kolkata', to: 'Mumbai', departureTime: '18:30', arrivalTime: '08:30', duration: '14', fare: 1400, amenities: ['AC', 'WiFi'], operatorName: 'MegaRide' },
      { busName: 'Coastal Express', busNumber: 'TG4005', busType: 'Sleeper', from: 'Kolkata', to: 'Mumbai', departureTime: '19:00', arrivalTime: '09:00', duration: '14', fare: 1550, amenities: ['AC', 'Snacks'], operatorName: 'Coastal Express' }
    ];

    for (const b of sampleBuses) {
      const rows = 10;
      const columns = 4;
      const seatMap = await generateSeatMap(rows, columns);
      const bus = new Bus({
        ...b,
        totalSeats: seatMap.length,
        availableSeats: seatMap.length,
        seatLayout: { rows, columns, seatMap },
        rating: 4.5,
        isActive: true
      });
      await bus.save();
    }

    console.log('Seeding complete');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error', err);
    process.exit(1);
  }
}

seed();