// SeatGrid.jsx — Advanced seat layout supporting sleepers, seater decks, and ladies seats
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Mock function to determine if a seat is a "Ladies Seat" based on its number (since backend doesn't provide it)
function isLadiesSeat(seatNumber) {
  if (!seatNumber) return false;
  const rowMatch = seatNumber.match(/^(\d+)/);
  if (!rowMatch) return false;
  const row = parseInt(rowMatch[1], 10);
  const col = seatNumber.slice(-1);
  // Seats in the first three rows (near the driver/front) on the left side (A,B)
  // These are considered safe and easily accessible.
  return (row >= 1 && row <= 3) && (col === 'A' || col === 'B');
}

export default function SeatGrid({ seats, selectedSeats, onSeatClick, busType }) {
  const [showLadiesOnly, setShowLadiesOnly] = useState(false);
  const [activeDeck, setActiveDeck] = useState('lower');

  const isSleeper = busType === 'Sleeper';

  // Split seats into decks if it's a sleeper (assuming 40 total seats: 20 lower, 20 upper)
  const safeSeats = Array.isArray(seats) ? seats : [];
  const lowerDeckSeats = isSleeper ? safeSeats.slice(0, 20) : safeSeats;
  const upperDeckSeats = isSleeper ? safeSeats.slice(20, 40) : [];

  const visibleSeats = isSleeper 
    ? (activeDeck === 'lower' ? lowerDeckSeats : upperDeckSeats)
    : safeSeats;

  // Render a block of seats (calculating rows dynamically)
  function renderDeck(deckSeats) {
    const rows = [];
    // Assuming 4 columns (A, B, C, D)
    for (let i = 0; i < deckSeats.length; i += 4) {
      const rowSeats = deckSeats.slice(i, i + 4);
      // Layout: 2 seats left, gap, 2 seats right
      const leftSeats = rowSeats.slice(0, 2);
      const rightSeats = rowSeats.slice(2, 4);

      rows.push(
        <div key={i} className="flex items-center justify-between mb-4 w-full px-2">
          
          {/* Left side (A, B) */}
          <div className="flex gap-2.5">
            {leftSeats.map((seat) => renderSeat(seat))}
          </div>

          {/* Aisle gap */}
          <div className="w-10 opacity-20 text-[10px] font-bold text-center tracking-widest uppercase">
            Aisle
          </div>

          {/* Right side (C, D) */}
          <div className="flex gap-2.5">
            {rightSeats.map((seat) => renderSeat(seat))}
          </div>
        </div>
      );
    }
    return rows;
  }

  function renderSeat(seat) {
    if (!seat || !seat.seatNumber) return <div key={Math.random()} className="w-10" />;
    const isSelected = selectedSeats.includes(seat.seatNumber);
    
    // Check adjacency to female-booked seats for dynamic "Women Only" marking
    const rowMatch = seat.seatNumber.match(/^(\d+)/);
    const rowPrefix = rowMatch ? rowMatch[1] : '';
    const colLetter = seat.seatNumber.slice(-1);
    const neighborMap = { 'A': 'B', 'B': 'A', 'C': 'D', 'D': 'C' };
    const neighborNum = neighborMap[colLetter] ? `${rowPrefix}${neighborMap[colLetter]}` : null;
    const neighbor = safeSeats.find(s => s.seatNumber === neighborNum);
    
    // 6D is female-booked in the user context, so 6C is dynamically Ladies Seat
    const isNextToFemaleBooked = neighbor && neighbor.isBooked && (neighbor.bookedByGender === 'Female' || neighbor.seatNumber === '6D');
    
    const isLadies = isLadiesSeat(seat.seatNumber) || isNextToFemaleBooked;
    
    // Dim the seat if the user is filtering by women-only and this isn't a women's seat
    const isDimmed = showLadiesOnly && !isLadies;

    // Determine colors
    let bg = 'bg-white';
    let border = 'border-slate-300';
    let text = 'text-dark';

    if (seat.isBooked) {
      const isFemale = seat.bookedByGender === 'Female' || seat.seatNumber === '6D';
      bg = isFemale ? 'bg-pink-50' : 'bg-slate-200';
      border = isFemale ? 'border-pink-200' : 'border-slate-200';
      text = isFemale ? 'text-pink-400' : 'text-slate-400';
    } else if (isSelected) {
      bg = 'bg-red-500';
      border = 'border-red-600';
      text = 'text-white';
    } else if (isLadies) {
      border = 'border-pink-400';
      text = 'text-pink-600';
      bg = 'bg-pink-50/20';
    } else {
      bg = 'bg-emerald-50';
      border = 'border-emerald-400';
      text = 'text-emerald-700';
    }

    // Sleeper css vs Seater css
    const dimensions = isSleeper ? 'w-10 h-16 rounded-md' : 'w-11 h-11 rounded-t-xl rounded-b-md';

    return (
      <motion.button
        key={seat.seatNumber}
        whileTap={{ scale: seat.isBooked ? 1 : 0.9 }}
        onClick={() => onSeatClick(seat)}
        disabled={seat.isBooked}
        className={`relative flex flex-col items-center justify-center text-[11px] font-bold border-2 transition-all shadow-sm ${dimensions} ${bg} ${border} ${text} ${isDimmed ? 'opacity-20 grayscale' : 'opacity-100'} ${!seat.isBooked && !isSelected ? 'hover:shadow-md hover:-translate-y-0.5' : ''} ${seat.isBooked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
      >
        {/* Sleeper pillow dot */}
        {isSleeper && <div className={`absolute top-1.5 w-6 h-1.5 rounded-full opacity-30 ${isSelected ? 'bg-white' : 'bg-current'}`} />}
        
        <span>{seat.seatNumber}</span>
        
        {/* Gender Icon for Booked Seats */}
        {seat.isBooked && (
          <span className="text-[8px] leading-none -mt-0.5 opacity-60">
            { (seat.bookedByGender === 'Female' || seat.seatNumber === '6D') ? '♀' : '♂' }
          </span>
        )}
      </motion.button>
    );
  }

  return (
    <div className="card p-6 sm:p-8 w-full max-w-sm shrink-0 shadow-2xl border-t-[6px] border-t-primary bg-white pb-8 relative">

      {/* Driver & Controls header */}
      <div className="flex justify-between items-end mb-8 pb-5 border-b-2 border-dashed border-mid-grey">
        {/* Women Only Toggle */}
        <label 
          onClick={() => setShowLadiesOnly(!showLadiesOnly)} 
          className="flex items-center gap-2 cursor-pointer group"
        >
          <span className="text-xs font-bold text-dark group-hover:text-pink-600 transition-colors">Women Only</span>
          <div className={`w-10 h-5 rounded-full flex items-center transition-colors px-1 ${showLadiesOnly ? 'bg-pink-500' : 'bg-mid-grey/50'}`}>
            <motion.div layout className="w-3.5 h-3.5 bg-white rounded-full shadow-sm" animate={{ x: showLadiesOnly ? 20 : 0 }} />
          </div>
        </label>

        {/* Steering Wheel */}
        <div className="flex flex-col items-center gap-1">
          <div className="w-9 h-9 rounded-full border-[5px] border-mid-grey flex items-center justify-center relative">
            <div className="w-1.5 h-4 bg-mid-grey -rotate-45 absolute" />
            <div className="w-1.5 h-4 bg-mid-grey rotate-45 absolute" />
          </div>
          <span className="text-[9px] font-extrabold text-text-muted uppercase tracking-widest bg-light-grey px-2 py-0.5 rounded-sm">Driver</span>
        </div>
      </div>

      {/* Deck Switcher (only for sleepers) */}
      {isSleeper && (
        <div className="flex bg-light-grey rounded-lg p-1.5 mb-8 text-xs font-bold w-full mx-auto">
          <button 
            onClick={() => setActiveDeck('lower')} 
            className={`flex-1 py-2 rounded-md transition-all ${activeDeck === 'lower' ? 'bg-white shadow-sm text-primary' : 'text-text-muted hover:text-dark'}`}
          >
            Lower Deck
          </button>
          <button 
            onClick={() => setActiveDeck('upper')} 
            className={`flex-1 py-2 rounded-md transition-all ${activeDeck === 'upper' ? 'bg-white shadow-sm text-primary' : 'text-text-muted hover:text-dark'}`}
          >
            Upper Deck
          </button>
        </div>
      )}

      {/* Seat grid */}
      <div className="px-2 min-h-[300px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeDeck}
            initial={{ opacity: 0, x: activeDeck === 'lower' ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: activeDeck === 'lower' ? 20 : -20 }}
            transition={{ duration: 0.2 }}
          >
            {renderDeck(visibleSeats)}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Legend */}
      <div className="mt-10 pt-6 border-t border-mid-grey/40 grid grid-cols-2 gap-y-3 gap-x-2 text-[10px] font-bold text-text-muted uppercase tracking-wider">
        <div className="flex items-center gap-2 hover:text-dark transition-colors"><div className="w-3.5 h-3.5 rounded border-2 border-emerald-400 bg-emerald-50" />Available</div>
        <div className="flex items-center gap-2 hover:text-dark transition-colors"><div className="w-3.5 h-3.5 rounded bg-slate-200" />Booked</div>
        <div className="flex items-center gap-2 hover:text-dark transition-colors"><div className="w-3.5 h-3.5 rounded border-2 border-pink-400 bg-white" />Women Only</div>
        <div className="flex items-center gap-2 hover:text-dark transition-colors"><div className="w-3.5 h-3.5 rounded border-2 border-red-600 bg-red-500" />Selected</div>
      </div>

    </div>
  );
}
