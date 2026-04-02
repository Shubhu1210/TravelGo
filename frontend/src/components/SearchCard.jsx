// SearchCard.jsx — the search form on the home page with smart autocomplete
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { indianCities } from '../data/indianCities';

// Smart Autocomplete input for selecting cities
function Autocomplete({ value, onChange, placeholder, options, icon }) {
  const [isOpen, setIsOpen] = useState(false);

  // Filter cities based on user input
  const filtered = options.filter(city => city.toLowerCase().includes(value.toLowerCase()));

  return (
    <div className="relative w-full">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-primary text-sm">{icon}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        className="input-field pl-9 w-full font-bold text-dark placeholder:font-medium placeholder:text-text-muted/60"
        placeholder={placeholder}
        required
      />
      
      {/* Dropdown list of matching cities */}
      <AnimatePresence>
        {isOpen && filtered.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 w-full bg-white mt-1 border border-mid-grey/50 rounded-xl shadow-card max-h-56 overflow-y-auto"
          >
            {filtered.map(city => (
              <li
                key={city}
                // Using onMouseDown because onClick fires after onBlur, causing the list to close before selection registers
                onMouseDown={(e) => { e.preventDefault(); onChange(city); setIsOpen(false); }}
                className="px-4 py-2.5 hover:bg-light-grey cursor-pointer text-sm font-bold text-dark border-b border-light-grey last:border-0 flex items-center gap-2"
              >
                <span className="text-text-muted text-xs">📍</span> {city}
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="px-4 py-3 text-sm text-text-muted text-center italic">No cities found</li>
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SearchCard({ from, to, tripType, departureDate, returnDate, today, onFromChange, onToChange, onTripTypeChange, onDepartureDateChange, onReturnDateChange, onSwap, onSubmit }) {
  const [isSwapping, setIsSwapping] = useState(false);

  // Compute the max bookable date: exactly 2 calendar months from today
  const maxDate = (() => {
    const d = new Date(today);
    d.setMonth(d.getMonth() + 2);
    return d.toISOString().split('T')[0];
  })();

  function handleAnimatedSwap() {
    setIsSwapping(true);
    onSwap();
    setTimeout(() => setIsSwapping(false), 300);
  }

  return (
    <div className="bg-white rounded-3xl shadow-2xl p-6 md:p-8 text-left max-w-[1000px] mx-auto border border-mid-grey/20 relative z-20">

      {/* Trip type toggle — One Way or Round Trip */}
      <div className="flex gap-2 mb-6">
        {['oneway', 'roundtrip'].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => onTripTypeChange(type)}
            className={`px-5 py-2 rounded-full text-sm font-bold transition-all duration-200 ${
              tripType === type 
                ? 'bg-primary/10 text-primary border border-primary/20' 
                : 'bg-transparent text-text-muted border border-transparent hover:bg-light-grey hover:text-dark'
            }`}
          >
            {type === 'oneway' ? 'One Way' : 'Round Trip'}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">

          {/* From & To with animated swap button */}
          <div className="flex flex-col md:flex-row gap-3 relative md:col-span-5">
            <div className="flex-1 min-w-0">
              <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">From</label>
              <Autocomplete value={from} onChange={onFromChange} options={indianCities} placeholder="Leaving from" icon="📍" />
            </div>

            <div className="hidden md:flex flex-col justify-end pb-1 shrink-0 px-1">
              <button 
                type="button" 
                onClick={handleAnimatedSwap} 
                title="Swap cities" 
                className={`w-10 h-10 bg-light-grey hover:bg-primary/10 text-dark hover:text-primary border border-mid-grey hover:border-primary/30 rounded-full flex items-center justify-center text-lg transition-all duration-300 ${isSwapping ? 'rotate-180 scale-90' : 'rotate-0 scale-100'}`}
              >
                ⇄
              </button>
            </div>

            <div className="flex-1">
              <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">To</label>
              <Autocomplete value={to} onChange={onToChange} options={indianCities} placeholder="Going to" icon="🏁" />
            </div>
          </div>

          {/* Dates */}
          <div className={`flex gap-3 ${tripType === 'roundtrip' ? 'md:col-span-5' : 'md:col-span-4'}`}>
            <div className="flex-1 min-w-0">
              <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2 truncate">Departure Date</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-primary text-sm">📅</span>
                <input
                  type="date"
                  min={today}
                  max={maxDate}
                  value={departureDate}
                  onChange={(event) => onDepartureDateChange(event.target.value)}
                  required
                  className="input-field pl-9 font-bold text-dark"
                  title={`Choose a date between today and ${maxDate}`}
                />
              </div>
            </div>

            {tripType === 'roundtrip' && (
              <div className="flex-1 min-w-0">
                <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2 truncate">Return Date</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-primary text-sm">📅</span>
                  <input
                    type="date"
                    min={departureDate || today}
                    max={maxDate}
                    value={returnDate}
                    onChange={(event) => onReturnDateChange(event.target.value)}
                    required
                    className="input-field pl-9 font-bold text-dark"
                    title={`Choose a return date up to ${maxDate}`}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Search Button */}
          <div className={`flex items-end ${tripType === 'roundtrip' ? 'md:col-span-2' : 'md:col-span-3'}`}>
            <button type="submit" className="w-full btn-primary h-[46px] text-base font-bold tracking-wide shadow-md shadow-primary/20 hover:shadow-lg transition-all px-2 whitespace-nowrap overflow-hidden">
              {tripType === 'roundtrip' ? 'Search →' : 'Search Buses →'}
            </button>
          </div>
          
        </div>
      </form>
    </div>
  );
}
