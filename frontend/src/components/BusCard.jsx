// BusCard.jsx — shows a single bus result in the search results list
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { cityPoints, cancellationPolicy } from '../data/mockData';

// Converts decimal hours (like 5.5) to a readable "5h 30m" format
function formatDuration(hours) {
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);
  return `${wholeHours}h ${minutes > 0 ? `${minutes}m` : ''}`;
}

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

export default function BusCard({ bus, animationDelay, departureDate, returnDate, isReturnLeg }) {
  const originalFare = (bus.fare * 1.2).toFixed(0);
  const [isPolicyOpen, setIsPolicyOpen] = useState(false);
  const [isPointsOpen, setIsPointsOpen] = useState(false);

  const handleTogglePoints = () => { setIsPointsOpen(!isPointsOpen); setIsPolicyOpen(false); };
  const handleTogglePolicy = () => { setIsPolicyOpen(!isPolicyOpen); setIsPointsOpen(false); };

  const boardingList = cityPoints[bus.from]?.boarding || [];
  const droppingList = cityPoints[bus.to]?.dropping || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: animationDelay }}
      className="card p-5 hover:shadow-card-hover transition-shadow duration-300 border border-transparent hover:border-primary/10 overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">

        {/* Operator name, star rating and bus type badge */}
        <div className="w-full sm:w-1/4 shrink-0">
          <div className="flex border-b border-transparent items-center gap-2 mb-0.5">
            <h3 className="font-extrabold text-lg text-dark truncate">{bus.operatorName}</h3>
            {bus.rating && (
              <span className="flex items-center gap-0.5 bg-green-600/90 text-white text-[10px] uppercase tracking-wide font-extrabold px-1.5 py-0.5 rounded shadow-sm">
                ★ {bus.rating}
              </span>
            )}
          </div>
          <p className="text-xs text-text-muted">{bus.busName}</p>
          <div className="flex items-center gap-2 mt-3">
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider border ${
              (bus.amenities && bus.amenities.includes('AC')) 
                ? 'border-sky-200 bg-sky-50 text-sky-600' 
                : 'border-slate-200 bg-slate-50 text-slate-600'
            }`}>
              {(bus.amenities && bus.amenities.includes('AC')) ? 'A/C' : 'NON A/C'}
            </span>
            <span className="text-xs font-semibold text-primary/80 bg-primary/10 px-2 py-0.5 rounded">
              {bus.busType || 'Seater'}
            </span>
            <div className="flex items-center gap-1.5 ml-1 border-l border-mid-grey/50 pl-2.5">
              <span title="Free WiFi" className="text-[10px] w-5 h-5 rounded-full bg-light-grey flex items-center justify-center grayscale opacity-60 hover:opacity-100 hover:text-primary transition-all cursor-help">📶</span>
              <span title="Charging Point" className="text-[10px] w-5 h-5 rounded-full bg-light-grey flex items-center justify-center grayscale opacity-60 hover:opacity-100 hover:text-primary transition-all cursor-help">🔌</span>
              <span title="Water Bottle" className="text-[10px] w-5 h-5 rounded-full bg-light-grey flex items-center justify-center grayscale opacity-60 hover:opacity-100 hover:text-primary transition-all cursor-help">💧</span>
              <span title="Emergency SOS" className="text-[10px] w-5 h-5 rounded-full bg-light-grey flex items-center justify-center grayscale opacity-60 hover:opacity-100 hover:text-red-500 transition-all cursor-help">🆘</span>
            </div>
          </div>
        </div>

        {/* Route with departure → arrival time */}
        <div className="flex-1 flex items-center justify-between xl:px-8 relative">
          <div className="text-center">
            <div className="text-xl font-extrabold text-dark">{bus.departureTime || '--:--'}</div>
            <div className="text-xs text-text-muted font-medium mt-1">{bus.from}</div>
          </div>

          <div className="flex-1 flex flex-col items-center px-4 relative">
            <span className="text-[11px] font-medium text-text-muted mb-1 bg-white px-2 relative z-10">
              {formatDuration(bus.duration)}
            </span>
            <div className="w-full h-[2px] bg-mid-grey absolute top-1/2 -translate-y-1/2" />
            <div className={`w-2 h-2 rounded-full border-2 absolute left-2 top-1/2 -translate-y-1/2 z-10 ${bus.departureTime?.includes('AM') ? 'border-amber-400 bg-amber-50' : 'border-indigo-400 bg-indigo-50'}`} />
            <div className="w-2 h-2 rounded-full bg-dark absolute right-2 top-1/2 -translate-y-1/2 z-10" />
          </div>

          <div className="text-center">
            <div className="text-xl font-extrabold text-dark">{bus.arrivalTime || '--:--'}</div>
            <div className="text-xs text-text-muted font-medium mt-1">{bus.to}</div>
          </div>
        </div>

        {/* Price and book button */}
        <div className="w-full sm:w-48 shrink-0 flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 sm:border-l border-mid-grey/50 pt-4 sm:pt-0 sm:pl-6 mt-2 sm:mt-0">
          <div className="text-left sm:text-right">
            <div className="text-xs text-text-muted line-through mb-0.5">₹ {originalFare}</div>
            <div className="text-[26px] font-extrabold text-dark leading-none tracking-tight">₹ {bus.fare}</div>
            <p className="text-[10px] text-text-muted mt-1.5 uppercase font-bold tracking-wider">{bus.availableSeats} Seats Left</p>
          </div>
          <Link to={`/buses/${bus._id}?departureDate=${departureDate}${returnDate ? `&returnDate=${returnDate}` : ''}${isReturnLeg ? '&isReturnLeg=true' : ''}`} className="btn-primary py-2.5 px-6 shrink-0 sm:mt-4 shadow-md shadow-primary/20 w-full text-center">
            View Seats
          </Link>
        </div>

      </div>

      {/* Info strip at the bottom */}
      <div className="mt-5 pt-3 border-t border-mid-grey/40 flex flex-col sm:flex-row gap-3 sm:gap-4 justify-between text-[11px] font-extrabold uppercase tracking-widest text-text-muted">
        <div className="flex gap-4">
          <span 
            className={`flex items-center gap-1.5 hover:text-dark transition-colors cursor-pointer py-1 select-none ${isPointsOpen ? 'text-primary' : ''}`}
            onClick={handleTogglePoints}
          >
            📍 Boarding/Dropping Points
          </span>
          <span 
            className={`flex items-center gap-1.5 hover:text-dark transition-colors cursor-pointer py-1 select-none ${isPolicyOpen ? 'text-primary' : ''}`}
            onClick={handleTogglePolicy}
          >
            🛡️ Cancellation Policy
          </span>
        </div>
        
        {/* Dynamic Amenities */}
        <div className="flex items-center gap-3">
          {bus.amenities?.filter(a => a !== 'AC').map(amenity => {
            const icons = { 'WiFi': '📶', 'Charging Point': '🔌', 'Blankets': '🛌', 'Water Bottle': '💧', 'Snacks': '🍿' };
            return (
              <span key={amenity} title={amenity} className="text-sm opacity-70 hover:opacity-100 transition-opacity cursor-help grayscale hover:grayscale-0">
                {icons[amenity] || '✨'}
              </span>
            );
          })}
        </div>
      </div>

      {/* Boarding/Dropping Points Accordion */}
      <AnimatePresence>
        {isPointsOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-4 p-4 sm:p-5 bg-light-grey/50 border border-mid-grey/50 rounded-xl">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 divide-y md:divide-y-0 md:divide-x divide-mid-grey/40">
                
                {/* Boarding */}
                <div className="pt-4 md:pt-0 md:pr-4">
                  <h4 className="flex items-center gap-2 text-[10px] font-extrabold text-text-muted uppercase tracking-widest mb-4">
                    <div className="w-2 h-2 rounded-full border-2 border-amber-400 bg-amber-50" />
                    Boarding in {bus.from}
                  </h4>
                  <div className="space-y-4 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                    {boardingList.map((pt, i) => {
                      const calculatedTime = addMinutes(bus.departureTime, i * 15);
                      return (
                        <div key={i} className="flex gap-3">
                          <span className="text-xs font-bold text-dark w-16 shrink-0">{calculatedTime}</span>
                          <div>
                            <p className="text-xs font-bold text-dark leading-tight">{pt.name}</p>
                            {pt.landmark && <p className="text-[10px] text-text-muted mt-0.5 leading-snug">{pt.landmark}</p>}
                          </div>
                        </div>
                      );
                    })}
                    {boardingList.length === 0 && <p className="text-xs text-text-muted italic">No specific points found.</p>}
                  </div>
                </div>

                {/* Dropping */}
                <div className="pt-4 md:pt-0 md:pl-8">
                  <h4 className="flex items-center gap-2 text-[10px] font-extrabold text-text-muted uppercase tracking-widest mb-4">
                    <div className="w-2 h-2 rounded-full border-2 border-indigo-400 bg-indigo-50" />
                    Dropping in {bus.to}
                  </h4>
                  <div className="space-y-4 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                    {droppingList.map((pt, i) => {
                      const calculatedTime = addMinutes(bus.arrivalTime, i * 15);
                      return (
                        <div key={i} className="flex gap-3">
                          <span className="text-xs font-bold text-dark w-16 shrink-0">{calculatedTime}</span>
                          <div>
                            <p className="text-xs font-bold text-dark leading-tight">{pt.name}</p>
                            {pt.landmark && <p className="text-[10px] text-text-muted mt-0.5 leading-snug">{pt.landmark}</p>}
                          </div>
                        </div>
                      );
                    })}
                    {droppingList.length === 0 && <p className="text-xs text-text-muted italic">No specific points found.</p>}
                  </div>
                </div>

              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cancellation Policy Accordion */}
      <AnimatePresence>
        {isPolicyOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-4 p-4 sm:p-5 bg-light-grey/50 border border-mid-grey/50 rounded-xl space-y-6">
              
              {/* Rules Table */}
              <div>
                <h4 className="text-[10px] font-extrabold text-text-muted uppercase tracking-widest mb-3">Cancellation Rules</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b-2 border-mid-grey text-[10px] uppercase tracking-wider text-text-muted">
                        <th className="py-2.5 px-3 font-extrabold">Time of Cancellation</th>
                        <th className="py-2.5 px-3 font-extrabold whitespace-nowrap">Charge</th>
                        <th className="py-2.5 px-3 font-extrabold whitespace-nowrap">Refund</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cancellationPolicy.rules.map((rule, idx) => (
                        <tr key={idx} className="border-b border-mid-grey/40 last:border-0 hover:bg-white transition-colors">
                          <td className="py-2.5 px-3 font-semibold text-dark">{rule.timeWindow}</td>
                          <td className="py-2.5 px-3 text-text-muted font-bold text-center">{rule.cancellationCharge}</td>
                          <td className={`py-2.5 px-3 font-extrabold text-center text-${rule.color}-600`}>{rule.refundPercent}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* General Rules + Refund Modes Grid */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                
                {/* General Rules */}
                <div className="md:col-span-3">
                  <h4 className="text-[10px] font-extrabold text-text-muted uppercase tracking-widest mb-3">General Rules</h4>
                  <ul className="list-decimal list-outside ml-4 space-y-1.5 text-[10px] sm:text-xs font-medium text-text-muted">
                    {cancellationPolicy.generalRules.map((rule, i) => (
                      <li key={i} className="pl-1 leading-relaxed">{rule}</li>
                    ))}
                  </ul>
                </div>

                {/* Refund Modes */}
                <div className="md:col-span-2">
                  <h4 className="text-[10px] font-extrabold text-text-muted uppercase tracking-widest mb-3">Refund Timelines</h4>
                  <div className="bg-white rounded-lg border border-mid-grey/60 shadow-sm divide-y divide-mid-grey/40">
                    {cancellationPolicy.refundModes.map((mode, i) => (
                      <div key={i} className="px-3 py-2 flex justify-between items-center text-[10px] sm:text-xs">
                        <span className="font-semibold text-dark">{mode.method}</span>
                        <span className="text-text-muted font-bold">{mode.duration}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
              
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
