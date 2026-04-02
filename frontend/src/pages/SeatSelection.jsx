// SeatSelection.jsx — shows the seat grid for a bus and lets the user pick seats,
// then opens the Razorpay checkout modal for payment before confirming the booking.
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

// Dynamically load the Razorpay checkout script from their CDN
function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (document.getElementById('razorpay-script')) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function SeatSelection() {
  const { id } = useParams();
  const [bus, setBus] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaymentLoading, setIsPaymentLoading] = useState(false);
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

  const searchParams = new URLSearchParams(useLocation().search);
  const departureDate = searchParams.get('departureDate') || '';
  const returnDate = searchParams.get('returnDate') || null;

  // Load this bus's details and seat layout when the page first opens
  useEffect(() => {
    async function loadBus() {
      try {
        const response = await API.get(`/buses/${id}`, { params: { departureDate } });
        setBus(response.data);
      } catch (error) {
        setBus(null);
      } finally {
        setIsLoading(false);
      }
    }
    loadBus();
  }, [id, departureDate]);

  // Pre-load the Razorpay script as soon as the component mounts
  useEffect(() => {
    loadRazorpayScript();
  }, []);

  // Auto-select boarding and dropping points when bus loads, or set a default if none exist in mockData
  useEffect(() => {
    if (bus) {
      const bOpts = cityPoints[bus.from]?.boarding || [];
      const dOpts = cityPoints[bus.to]?.dropping || [];

      if (!boardingPoint) {
        if (bOpts.length > 0) {
          setBoardingPoint({ ...bOpts[0], time: bus.departureTime });
        } else {
          setBoardingPoint({ id: 'default', name: `${bus.from} Main Stand`, time: bus.departureTime, landmark: 'Main Boarding Point' });
        }
      }

      if (!droppingPoint) {
        if (dOpts.length > 0) {
          setDroppingPoint({ ...dOpts[0], time: bus.arrivalTime });
        } else {
          setDroppingPoint({ id: 'default', name: `${bus.to} City Center`, time: bus.arrivalTime, landmark: 'Main Drop Zone' });
        }
      }
    }
  }, [bus, boardingPoint, droppingPoint]);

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

  // ── Razorpay Payment Flow ─────────────────────────────────────────────────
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

    // Check age limits: min 0, max 105
    const invalidAge = passengerDetails.some(p => {
      const ageNum = parseInt(p.age, 10);
      return isNaN(ageNum) || ageNum < 0 || ageNum > 105;
    });
    if (invalidAge) {
      alert('Passenger age must be between 0 and 105 years.');
      return;
    }

    // NEW: Adjacency Gender Restriction
    const maleSeats = selectedSeats.filter(sNum => passengerList[sNum]?.gender === 'Male');
    for (const mSeat of maleSeats) {
       const rowMatch = mSeat.match(/^(\d+)/);
       const rowNum = rowMatch ? rowMatch[1] : '';
       const colLetter = mSeat.slice(-1);
       const nMap = { 'A': 'B', 'B': 'A', 'C': 'D', 'D': 'C' };
       const neighborNum = nMap[colLetter] ? `${rowNum}${nMap[colLetter]}` : null;
       
       if (neighborNum) {
          const neighborInBus = bus.seatLayout?.seatMap?.find(s => s.seatNumber === neighborNum);
          const neighborInBooking = selectedSeats.includes(neighborNum);
          const isNeighborFemale = neighborInBus && neighborInBus.isBooked && (neighborInBus.bookedByGender === 'Female' || neighborInBus.seatNumber === '6D');
          
          if (isNeighborFemale && !neighborInBooking) {
             alert(`Booking Error: Male passenger cannot book seat ${mSeat} next to a female-booked seat (${neighborNum}).`);
             return;
          }
       }
    }

    const isReturnLeg = searchParams.get('isReturnLeg') === 'true';

    // Step 1: For round-trip outbound leg — save selection and navigate to return bus search
    if (returnDate) {
      const payload = {
        busId: id,
        journeyDate: departureDate || new Date().toISOString().slice(0, 10),
        selectedSeats,
        boardingPoint: boardingPoint.name,
        droppingPoint: droppingPoint.name,
        passengerDetails,
      };
      localStorage.setItem('pending_outbound_booking', JSON.stringify(payload));
      alert('Outbound trip selection saved! Now select your return bus.');
      navigate(`/buses?from=${bus.to}&to=${bus.from}&departureDate=${returnDate}&isReturnLeg=true`);
      return;
    }

    // Step 2: Open Razorpay for payment
    setIsPaymentLoading(true);

    try {
      // Ensure the Razorpay script is loaded
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        alert('Razorpay failed to load. Please check your internet connection and try again.');
        setIsPaymentLoading(false);
        return;
      }

      // Create a Razorpay order on the backend
      const orderRes = await API.post('/bookings/create-order', {
        busId: id,
        selectedSeats,
      });
      const { orderId, amount, currency, keyId } = orderRes.data;

      // Build the booking payload to send after payment succeeds
      const bookingPayload = {
        busId: id,
        journeyDate: departureDate || new Date().toISOString().slice(0, 10),
        selectedSeats,
        boardingPoint: boardingPoint.name,
        droppingPoint: droppingPoint.name,
        passengerDetails,
      };

      // If this is the return leg of a round trip, we need to book the outbound first.
      // We'll handle that in the payment success handler.
      const pendingOutbound = isReturnLeg ? localStorage.getItem('pending_outbound_booking') : null;

      // Configure and open the Razorpay checkout modal
      const options = {
        key: keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount,
        currency,
        name: 'TravelGo',
        description: `${bus.from} → ${bus.to} | ${selectedSeats.join(', ')}`,
        order_id: orderId,
        image: '', // You can add your logo URL here
        prefill: {
          name: passengerDetails[0]?.name || '',
        },
        theme: {
          color: '#FF6B35', // TravelGo primary orange
        },
        modal: {
          ondismiss: () => {
            setIsPaymentLoading(false);
          },
        },
        handler: async function (response) {
          // Payment successful — verify on backend and create booking
          try {
            // Book outbound leg first if this is a round trip return leg
            if (pendingOutbound) {
              await API.post('/bookings', JSON.parse(pendingOutbound));
              localStorage.removeItem('pending_outbound_booking');
            }

            // Verify payment and create the current booking
            const verifyRes = await API.post('/bookings/verify-payment', {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              bookingPayload,
            });

            navigate(`/booking-confirmation/${verifyRes.data.booking.bookingId}`);
          } catch (err) {
            alert('Payment was received but booking confirmation failed. Please contact support with your payment ID: ' + response.razorpay_payment_id);
            setIsPaymentLoading(false);
          }
        },
      };

      const rzp = new window.Razorpay(options);

      // Handle payment failure (e.g. wrong card, network error)
      rzp.on('payment.failed', function (response) {
        alert(`Payment failed: ${response.error.description}. Please try again.`);
        setIsPaymentLoading(false);
      });

      rzp.open();
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not initiate payment. Please try again.';
      alert(msg);
      setIsPaymentLoading(false);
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

  const genericCancellationRule = cancellationPolicy.rules[1];

  const baseFare = selectedSeats.length * bus.fare;
  const taxes = Math.round(baseFare * 0.05); // 5% GST
  const convFee = selectedSeats.length > 0 ? 50 : 0;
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
                  <p className="text-[9px] font-bold text-primary bg-primary/5 px-2 py-1 rounded inline-block mb-2">Note: Children under 8 travel free (No separate seat provided)</p>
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
                          min="0"
                          max="105"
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
                      <span>Taxes &amp; GST (5%)</span>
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

                  {/* Razorpay Pay Button */}
                  <button
                    id="razorpay-pay-btn"
                    onClick={handleProceedToPay}
                    disabled={isPaymentLoading}
                    className="w-full btn-primary py-3.5 text-base font-extrabold tracking-wide uppercase shadow-lg shadow-primary/20 hover:shadow-primary/40 focus:scale-[0.98] transition-all mb-4 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isPaymentLoading ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                        </svg>
                        Processing...
                      </>
                    ) : (
                      <>
                        {/* Razorpay logo SVG inline */}
                        <svg width="18" height="18" viewBox="0 0 245 280" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                          <path d="M0 280L48.5 0L196.5 95L142 148.5L245 280H176.5L100 172L80 280H0Z" fill="white"/>
                        </svg>
                        Pay ₹{totalAmount} Securely
                      </>
                    )}
                  </button>

                  {/* Razorpay trust badges */}
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <svg className="w-3.5 h-3.5 text-green-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/></svg>
                    <span className="text-[10px] font-bold text-text-muted">256-bit SSL Secured</span>
                    <span className="text-mid-grey">•</span>
                    <span className="text-[10px] font-bold text-text-muted">Powered by Razorpay</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <p className="text-[10px] text-center text-text-muted">
              By clicking proceed, you agree to our Terms of Service &amp; Cancellation Policy.
            </p>
          </motion.div>
        </aside>

      </div>
    </div>
  );
}