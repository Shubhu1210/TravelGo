// SeatSelection.jsx — shows the seat grid for a bus and lets the user pick seats
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import API from '../api/axios';
import SeatGrid from '../components/SeatGrid';
import { cityPoints, cancellationPolicy } from '../data/mockData';

// Dynamically stagger times like '10:30 PM' or '18:30' by adding offset minutes
function addMinutes(timeString, minutesToAdd) {
  if (!timeString) return '';
  const isAMPM = timeString.toLowerCase().includes('m');
  let timeStr = timeString;
  let modifier = '';
  
  if (isAMPM) {
    const parts = timeString.split(' ');
    timeStr = parts[0];
    modifier = parts[1]?.toUpperCase() || '';
  }

  let [hours, minutes] = timeStr.split(':').map(Number);

  if (isAMPM) {
    if (hours === 12 && modifier === 'AM') hours = 0;
    if (hours !== 12 && modifier === 'PM') hours += 12;
  }

  const date = new Date();
  date.setHours(hours || 0);
  date.setMinutes((minutes || 0) + minutesToAdd);

  let newHours = date.getHours();
  let newMins = date.getMinutes();
  
  if (isAMPM) {
    const newModifier = newHours >= 12 ? 'PM' : 'AM';
    newHours = newHours % 12;
    newHours = newHours ? newHours : 12;
    return `${newHours}:${newMins.toString().padStart(2, '0')} ${newModifier}`;
  } else {
    return `${newHours.toString().padStart(2, '0')}:${newMins.toString().padStart(2, '0')}`;
  }
}

export default function SeatSelection() {
  const { id } = useParams();
  const [bus, setBus] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const [boardingPoint, setBoardingPoint] = useState(null);
  const [droppingPoint, setDroppingPoint] = useState(null);
  const [isBoardingOpen, setIsBoardingOpen] = useState(false);
  const [isDroppingOpen, setIsDroppingOpen] = useState(false);
  const [passengerList, setPassengerList] = useState({});

  function handlePassengerChange(seatNumber, field, value) {
    setPassengerList(prev => ({
      ...prev,
      [seatNumber]: { ...prev[seatNumber], [field]: value }
    }));
  }

  // Load this bus's details and seat layout when the page first opens
  useEffect(() => {
    async function loadBus() {
      try {
        const response = await API.get(`/buses/${id}`);
        setBus(response.data);
      } catch (error) {
        setBus(null);
      } finally {
        setIsLoading(false);
      }
    }
    loadBus();
  }, [id]);

  function handleSeatClick(seat) {
    if (seat.isBooked) return;

    const alreadySelected = selectedSeats.includes(seat.seatNumber);
    if (alreadySelected) {
      setSelectedSeats(selectedSeats.filter((number) => number !== seat.seatNumber));
      const newPassengerList = { ...passengerList };
      delete newPassengerList[seat.seatNumber];
      setPassengerList(newPassengerList);
    } else {
      if (selectedSeats.length >= 4) {
        alert('You can select a maximum of 4 seats per booking.');
        return;
      }
      setSelectedSeats([...selectedSeats, seat.seatNumber]);
      setPassengerList(prev => ({ ...prev, [seat.seatNumber]: { name: '', age: '', gender: '' } }));
    }
  }

  const searchParams = new URLSearchParams(useLocation().search);
  const returnDate = searchParams.get('returnDate') || null;

  async function handleProceedToPay() {
    if (selectedSeats.length === 0) {
      alert('Please select at least one seat.');
      return;
    }
    if (!boardingPoint || !droppingPoint) {
      alert('Please select your boarding and dropping points.');
      return;
    }
    const passengerDetails = selectedSeats.map(seat => passengerList[seat]);
    if (passengerDetails.some(p => !p.name || !p.age || !p.gender)) {
      alert('Please fill out all passenger details.');
      return;
    }

    try {
      const payload = {
        busId: id,
        journeyDate: new Date().toISOString().slice(0, 10),
        selectedSeats,
        boardingPoint: boardingPoint.name,
        droppingPoint: droppingPoint.name,
        passengerDetails,
      };
      const response = await API.post('/bookings', payload);

      if (returnDate) {
        alert('Outbound trip booked successfully! Now select your return bus.');
        const bookedBus = response.data.booking.bus;
        navigate(`/buses?from=${bookedBus.to}&to=${bookedBus.from}&departureDate=${returnDate}`);
      } else {
        navigate(`/booking-confirmation/${response.data.booking.bookingId}`);
      }
    } catch (error) {
      alert('Booking failed. Please try again.');
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-light-grey pt-24 pb-12 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="text-4xl mb-4">🚌</div>
          <div className="h-4 bg-mid-grey rounded w-48" />
        </div>
      </div>
    );
  }

  if (!bus) {
    return (
      <div className="min-h-screen bg-light-grey pt-24 pb-12 flex items-center justify-center">
        <div className="card text-center p-12">
          <h2 className="text-2xl font-bold text-dark mb-2">Bus Not Found</h2>
          <p className="text-text-muted mb-6">The bus you're looking for might have departed or doesn't exist.</p>
          <button onClick={() => navigate(-1)} className="btn-primary">Go Back</button>
        </div>
      </div>
    );
  }

  const visibleSeats = bus.seatLayout?.seatMap;
  const boardingOptions = cityPoints[bus.from]?.boarding || [];
  const droppingOptions = cityPoints[bus.to]?.dropping || [];

  if (!visibleSeats) {
    return (
      <div className="min-h-screen bg-light-grey pt-24 pb-12 flex items-center justify-center">
        <div className="card text-center p-12">
          <h2 className="text-2xl font-bold text-dark mb-2">Seat Layout Unavailable</h2>
          <p className="text-text-muted mb-6">The seat layout for this bus is currently not available in our system.</p>
          <button onClick={() => navigate(-1)} className="btn-primary">Go Back</button>
        </div>
      </div>
    );
  }

  const genericCancellationRule = cancellationPolicy.rules[1]; // "Between 48 to 72 hours before departure" rule as default highlight

  const baseFare = selectedSeats.length * bus.fare;
  const taxes = Math.round(baseFare * 0.05); // 5% GST
  const convFee = selectedSeats.length > 0 ? 50 : 0; // Flat ₹50 convenience fee
  const totalAmount = baseFare + taxes + convFee;

  return (
    <div className="min-h-screen bg-light-grey pt-24 pb-12 font-sans">

      {/* Header strip showing the route */}
      <div className="bg-dark text-white pt-6 pb-12 -mt-4 mb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-primary text-sm font-bold tracking-widest uppercase mb-1">{bus.operatorName}</div>
          <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-3 tracking-tight">
            {bus.from} <span className="text-primary text-lg">→</span> {bus.to}
          </h1>
          <p className="text-white/70 mt-1 text-sm font-semibold tracking-wide flex items-center gap-2">
            {bus.busName} <span className="text-white/30">•</span> {bus.ac ? 'A/C' : 'NON A/C'} <span className="text-white/30">•</span> {bus.busType || 'Seater'} <span className="text-white/30">•</span> Departs: {bus.departureTime}
          </p>
        </div>
      </div>

      {/* Seat grid (left) and booking summary (right) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row gap-8 -mt-14 relative z-10">

        <div className="flex-1 flex flex-col items-center sm:items-start lg:items-center">
          <SeatGrid seats={visibleSeats} selectedSeats={selectedSeats} onSeatClick={handleSeatClick} busType={bus.busType || 'Seater'} />
        </div>

        <aside className="w-full lg:w-[420px] shrink-0">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="card p-6 sm:p-8 sticky top-24 shadow-2xl border border-mid-grey/50"
          >
            <h3 className="text-xl font-extrabold text-dark tracking-tight mb-6 flex justify-between items-end">
              Booking Info
              <span className="text-xs font-bold text-text-muted bg-light-grey px-2 py-1 rounded">Max 4 seats</span>
            </h3>

            {/* Show which seats are selected */}
            <div className="bg-light-grey rounded-xl p-5 mb-6 border border-mid-grey/40">
              <div className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3">Selected Seats</div>
              <div className="flex flex-wrap gap-2.5">
                {selectedSeats.length > 0 ? (
                  selectedSeats.map((seatNumber) => (
                    <span key={seatNumber} className="bg-white border-2 border-primary text-primary font-bold text-sm px-3.5 py-1.5 rounded-lg shadow-sm">
                      {seatNumber}
                    </span>
                  ))
                ) : (
                  <span className="text-text-muted text-sm font-medium italic">No seats selected yet.</span>
                )}
              </div>
            </div>

            {/* Boarding and Dropping Points */}
            <div className="space-y-4 mb-6">
              {/* Boarding Custom Dropdown */}
              <div className="relative">
                <label className="block text-[11px] font-bold text-text-muted uppercase tracking-wider mb-1.5">Boarding Point</label>
                <div 
                  onClick={() => { setIsBoardingOpen(!isBoardingOpen); setIsDroppingOpen(false); }}
                  className="w-full bg-white border border-mid-grey text-dark text-sm font-semibold rounded-lg px-3 py-2.5 flex justify-between items-center cursor-pointer hover:border-primary transition-colors"
                >
                  <span className="truncate pr-2">{boardingPoint ? boardingPoint.name : 'Select Boarding Point'}</span>
                  <svg className={`w-4 h-4 shrink-0 text-text-muted transition-transform ${isBoardingOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                </div>
                {isBoardingOpen && (
                  <div className="absolute z-50 w-full mt-1 bg-white border border-mid-grey rounded-lg shadow-xl max-h-60 overflow-y-auto">
                    {boardingOptions.map((opt, idx) => {
                      const calculatedTime = addMinutes(bus.departureTime, idx * 15);
                      return (
                        <div 
                          key={idx}
                          onClick={() => { setBoardingPoint({ ...opt, time: calculatedTime }); setIsBoardingOpen(false); }}
                          className="px-3 py-2.5 hover:bg-light-grey cursor-pointer border-b border-mid-grey/40 last:border-0"
                        >
                          <div className="flex justify-between items-start mb-0.5">
                            <span className="font-bold text-sm text-dark">{opt.name}</span>
                            <span className="text-[10px] font-bold text-primary shrink-0 ml-2">{calculatedTime}</span>
                          </div>
                          {opt.landmark && <p className="text-[10px] text-text-muted font-medium leading-tight">{opt.landmark}</p>}
                        </div>
                      );
                    })}
                    {boardingOptions.length === 0 && (
                      <div className="p-3 text-xs text-text-muted italic text-center">No boarding points found.</div>
                    )}
                  </div>
                )}
              </div>

              {/* Dropping Custom Dropdown */}
              <div className="relative">
                <label className="block text-[11px] font-bold text-text-muted uppercase tracking-wider mb-1.5">Dropping Point</label>
                <div 
                  onClick={() => { setIsDroppingOpen(!isDroppingOpen); setIsBoardingOpen(false); }}
                  className="w-full bg-white border border-mid-grey text-dark text-sm font-semibold rounded-lg px-3 py-2.5 flex justify-between items-center cursor-pointer hover:border-primary transition-colors"
                >
                  <span className="truncate pr-2">{droppingPoint ? droppingPoint.name : 'Select Dropping Point'}</span>
                  <svg className={`w-4 h-4 shrink-0 text-text-muted transition-transform ${isDroppingOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                </div>
                {isDroppingOpen && (
                  <div className="absolute z-50 w-full mt-1 bg-white border border-mid-grey rounded-lg shadow-xl max-h-60 overflow-y-auto">
                    {droppingOptions.map((opt, idx) => {
                      const calculatedTime = addMinutes(bus.arrivalTime, idx * 15);
                      return (
                        <div 
                          key={idx}
                          onClick={() => { setDroppingPoint({ ...opt, time: calculatedTime }); setIsDroppingOpen(false); }}
                          className="px-3 py-2.5 hover:bg-light-grey cursor-pointer border-b border-mid-grey/40 last:border-0"
                        >
                          <div className="flex justify-between items-start mb-0.5">
                            <span className="font-bold text-sm text-dark">{opt.name}</span>
                            <span className="text-[10px] font-bold text-primary shrink-0 ml-2">{calculatedTime}</span>
                          </div>
                          {opt.landmark && <p className="text-[10px] text-text-muted font-medium leading-tight">{opt.landmark}</p>}
                        </div>
                      );
                    })}
                    {droppingOptions.length === 0 && (
                      <div className="p-3 text-xs text-text-muted italic text-center">No dropping points found.</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Cancellation Highlights Banner */}
            <div className={`mb-6 p-3 rounded-lg border flex items-start gap-2.5 bg-${genericCancellationRule.color}-50 border-${genericCancellationRule.color}-200`}>
              <svg className={`w-4 h-4 mt-0.5 shrink-0 text-${genericCancellationRule.color}-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <div>
                <p className={`text-[11px] font-extrabold uppercase tracking-widest text-${genericCancellationRule.color}-700 mb-0.5`}>Cancellation Policy</p>
                <p className={`text-xs font-semibold text-${genericCancellationRule.color}-900 leading-tight`}>
                  {genericCancellationRule.timeWindow}: <span className="font-extrabold">{genericCancellationRule.label}</span>
                </p>
              </div>
            </div>

            {/* Passenger Details Forms */}
            <AnimatePresence>
              {selectedSeats.length > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mb-6 space-y-4">
                  <div className="h-px bg-mid-grey w-full my-6"></div>
                  <h4 className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Passenger Details</h4>
                  {selectedSeats.map(seatNumber => (
                    <div key={seatNumber} className="bg-light-grey border border-mid-grey/50 rounded-lg p-3.5 space-y-3">
                      <div className="text-xs font-extrabold text-primary uppercase tracking-wide">Seat {seatNumber}</div>
                      <input 
                        type="text" 
                        placeholder="Full Name" 
                        value={passengerList[seatNumber]?.name || ''} 
                        onChange={e => handlePassengerChange(seatNumber, 'name', e.target.value)}
                        className="w-full bg-white border border-mid-grey rounded-md px-3 py-2 text-xs font-semibold outline-none focus:border-primary"
                      />
                      <div className="flex gap-2">
                        <input 
                          type="number" 
                          placeholder="Age" 
                          value={passengerList[seatNumber]?.age || ''} 
                          onChange={e => handlePassengerChange(seatNumber, 'age', e.target.value)}
                          className="w-1/3 bg-white border border-mid-grey rounded-md px-3 py-2 text-xs font-semibold outline-none focus:border-primary"
                        />
                        <select 
                          value={passengerList[seatNumber]?.gender || ''} 
                          onChange={e => handlePassengerChange(seatNumber, 'gender', e.target.value)}
                          className="w-2/3 bg-white border border-mid-grey rounded-md px-3 py-2 text-xs font-semibold outline-none focus:border-primary cursor-pointer"
                        >
                          <option value="">Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Fare Breakdown & Proceed */}
            <AnimatePresence>
              {selectedSeats.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="h-px bg-mid-grey w-full my-6"></div>
                  
                  <div className="mb-6 space-y-2">
                    <h4 className="text-[11px] font-bold text-text-muted uppercase tracking-wider mb-3">Fare Breakdown</h4>
                    <div className="flex justify-between text-sm font-semibold text-text-muted">
                      <span>Base Fare ({selectedSeats.length} {selectedSeats.length === 1 ? 'seat' : 'seats'})</span>
                      <span>₹ {baseFare}</span>
                    </div>
                    <div className="flex justify-between text-sm font-semibold text-text-muted">
                      <span>Taxes & GST (5%)</span>
                      <span>₹ {taxes}</span>
                    </div>
                    <div className="flex justify-between text-sm font-semibold text-text-muted">
                      <span>Convenience Fee</span>
                      <span>₹ {convFee}</span>
                    </div>
                    <div className="flex justify-between text-lg font-extrabold text-dark pt-3 border-t border-mid-grey border-dashed mt-2">
                      <span>Total Amount</span>
                      <span className="text-primary tracking-tight">₹ {totalAmount}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleProceedToPay}
                    className="w-full btn-primary py-3.5 text-base font-extrabold tracking-wide uppercase shadow-lg shadow-primary/20 hover:shadow-primary/40 focus:scale-[0.98] transition-all mb-4"
                  >
                    Proceed to Pay →
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <p className="text-[10px] text-center text-text-muted">
              By clicking proceed, you agree to our Terms of Service & Cancellation Policy.
            </p>
          </motion.div>
        </aside>

      </div>
    </div>
  );
}