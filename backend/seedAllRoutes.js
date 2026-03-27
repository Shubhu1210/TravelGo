/* seedAllRoutes.js — mass seeds 3 distinct bus tiers for every city combination */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Bus = require('./models/Bus');

dotenv.config();

const indianCities = [
  'Ahmedabad', 'Amritsar', 'Bangalore', 'Bhopal', 'Bhubaneswar',
  'Chandigarh', 'Chennai', 'Coimbatore', 'Delhi', 'Faridabad',
  'Ghaziabad', 'Goa', 'Gurgaon', 'Guwahati', 'Hyderabad',
  'Indore', 'Jaipur', 'Jalandhar', 'Jodhpur', 'Kanpur',
  'Kochi', 'Kolkata', 'Lucknow', 'Ludhiana', 'Madurai',
  'Mangalore', 'Mumbai', 'Mysore', 'Nagpur', 'Nashik',
  'Navi Mumbai', 'Noida', 'Patna', 'Pune', 'Raipur',
  'Rajkot', 'Ranchi', 'Surat', 'Thane', 'Thiruvananthapuram',
  'Tiruchirappalli', 'Udaipur', 'Vadodara', 'Varanasi',
  'Vijayawada', 'Visakhapatnam'
];

const premiumOperators = ['Volvo Skyline', 'Scania Lux', 'Mercedes Cruiser', 'IntrCity SmartBus', 'Zingbus Premium'];
const standardOperators = ['Royal Transit', 'SpeedLine', 'MetroTrans', 'ComfortBus', 'City Connect'];
const budgetOperators = ['State Roadways', 'Local Travels', 'Janta Express', 'Economy Lines'];

const allAmenities = ['WiFi', 'Charging Point', 'Blankets', 'Water Bottle', 'Snacks', 'Reading Light', 'Personal TV', 'Toilet'];

const sample = arr => arr[Math.floor(Math.random() * arr.length)];
const randomBetween = (min, max) => Math.random() * (max - min) + min;

function generateTimes(durationHours) {
  const h = Math.floor(Math.random() * 24);
  const m = Math.random() > 0.5 ? '00' : '30';
  const depTime = `${String(h).padStart(2, '0')}:${m}`;
  
  let endH = h + durationHours;
  let endM = m;
  if (endH >= 24) endH -= 24;
  if (endH >= 24) endH -= 24; // in case duration is > 24
  const arrTime = `${String(endH).padStart(2, '0')}:${endM}`;
  
  return { departureTime: depTime, arrivalTime: arrTime };
}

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

// Generates one bus based on tier specifications
function generateBusByTier(from, to, tierIndex, IDCounter) {
  const rows = 10;
  const columns = 4;
  const seatMap = generateSeatMap(rows, columns);
  
  let operatorName, busName, busType, duration, fare, rating, amenities;

  // Tier 0: Premium (Expensive, Fast, Full Amenities)
  if (tierIndex === 0) {
    operatorName = sample(premiumOperators);
    busName = `Premium A/C Sleeper`;
    busType = 'Sleeper';
    duration = Math.floor(randomBetween(6, 8)); // Fastest
    fare = Math.floor(randomBetween(1500, 3000)); // Highly expensive
    rating = Number(randomBetween(4.3, 5.0).toFixed(1)); // Best ratings
    
    const shuffled = [...allAmenities].sort(() => 0.5 - Math.random());
    amenities = ['AC', ...shuffled.slice(0, 5)]; // Always AC + 5 premium amenities
  } 
  // Tier 1: Standard (Mid-range fare, avg duration, decent amenities)
  else if (tierIndex === 1) {
    operatorName = sample(standardOperators);
    busName = `Standard Express`;
    busType = sample(['Semi-Sleeper', 'Seater']);
    duration = Math.floor(randomBetween(8, 11)); // Average speed
    fare = Math.floor(randomBetween(800, 1400)); // Medium fare
    rating = Number(randomBetween(3.7, 4.4).toFixed(1)); // Average ratings
    
    const shuffled = [...allAmenities].sort(() => 0.5 - Math.random());
    const hasAC = Math.random() > 0.3; // 70% chance of AC
    amenities = hasAC ? ['AC'] : [];
    amenities = [...amenities, ...shuffled.slice(0, 3)]; // 3 random amenities
  } 
  // Tier 2: Budget (Cheap, Slow, Barebones)
  else {
    operatorName = sample(budgetOperators);
    busName = `Economy Route`;
    busType = 'Seater';
    duration = Math.floor(randomBetween(11, 15)); // Slowest
    fare = Math.floor(randomBetween(300, 700)); // Cheapest
    rating = Number(randomBetween(2.8, 3.8).toFixed(1)); // Lower ratings
    
    const shuffled = ['Water Bottle', 'Reading Light', 'Charging Point'].sort(() => 0.5 - Math.random());
    amenities = shuffled.slice(0, Math.floor(randomBetween(0, 2))); // 0 to 1 basic amenities, NO AC
  }

  const times = generateTimes(duration);

  return {
    busName: busName,
    busNumber: `TG${10000 + IDCounter}`,
    busType: busType,
    from: from,
    to: to,
    departureTime: times.departureTime,
    arrivalTime: times.arrivalTime,
    duration: String(duration),
    totalSeats: seatMap.length,
    availableSeats: seatMap.length,
    fare: fare,
    amenities: amenities,
    seatLayout: { rows, columns, seatMap }, 
    operatorName: operatorName,
    rating: rating,
    isActive: true
  };
}

async function seedBuses() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to Database. Starting massive tier-based seed operation...');

    await Bus.deleteMany({});
    console.log('Cleared existing buses.');

    const busDocs = [];
    console.log(`Generating 3 distinct tiers (Premium, Standard, Budget) for every route...`);

    let count = 1;
    for (const from of indianCities) {
      for (const to of indianCities) {
        if (from === to) continue;
        
        // 3 buses per route (Tier 0, 1, 2)
        for (let tierIndex = 0; tierIndex < 3; tierIndex++) {
            const doc = generateBusByTier(from, to, tierIndex, count);
            busDocs.push(doc);
            count++;
        }
      }
    }

    console.log(`Total buses to insert: ${busDocs.length}`);
    
    const batchSize = 1000;
    for (let b = 0; b < busDocs.length; b += batchSize) {
        const batch = busDocs.slice(b, b + batchSize);
        await Bus.insertMany(batch);
        console.log(`Inserted batch ${b / batchSize + 1} of ${Math.ceil(busDocs.length / batchSize)}`);
    }

    console.log('Successfully seeded all buses with realistic pricing and duration tiers!');
    process.exit(0);

  } catch (err) {
    console.error('Error seeding data:', err);
    process.exit(1);
  }
}

seedBuses();
