// FilterSidebar.jsx — shows all filter controls on the search results page
import React from 'react';
import { serviceProviders, timeSlots } from '../data/indianCities';

export default function FilterSidebar({ filters, selectedOperators, selectedTimes, availableOperators = [], onFilterChange, onOperatorToggle, onTimeToggle, onClearAll }) {
  const busTypes = ['AC', 'NON AC', 'Sleeper', 'Seater'];
  const operatorsToShow = availableOperators;

  return (
    <aside className="w-full flex flex-col gap-6">
      <div className="flex items-center justify-between pb-4 border-b border-mid-grey">
        <h3 className="text-xl font-extrabold text-dark tracking-tight">Filters</h3>
        <button onClick={onClearAll} className="text-primary text-sm font-bold hover:underline">
          Clear All
        </button>
      </div>

      {/* Bus type — Chips */}
      <div>
        <h4 className="font-bold text-text-muted text-sm mb-3 uppercase tracking-wider">Bus Type</h4>
        <div className="grid grid-cols-2 gap-2">
          {busTypes.map((type) => {
            // Because filters.busType currently only stores one string in SearchResults state, we can keep it simple or expand it.
            // Let's assume filters.busType can represent AC/NON-AC or we expand filters in SearchResults.
            // Wait, the user can only select one type if it's a string. So we just set it.
            const isActive = filters.busType === type;
            return (
              <button
                key={type}
                onClick={() => onFilterChange('busType', isActive ? '' : type)}
                className={`py-2 rounded-lg text-[11px] font-extrabold uppercase tracking-wide border transition-all ${
                  isActive
                    ? 'bg-primary/10 text-primary border-primary'
                    : 'bg-white text-text-muted border-mid-grey hover:border-primary/50 hover:text-dark'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* Departure time slots - Chips */}
      <div>
        <h4 className="font-bold text-text-muted text-sm mb-3 uppercase tracking-wider">Departure Time</h4>
        <div className="grid grid-cols-2 gap-2">
          {timeSlots.map((slot) => {
            // Simplify text for chips e.g. "Early Morning (12am-8am)" -> "12am - 8am"
            const shortSlot = slot.split('(')[1]?.replace(')', '') || slot;
            const period = slot.split(' ')[0]; // Early, Morning, Mid-Day, etc.
            const isActive = selectedTimes.includes(slot);
            return (
              <button
                key={slot}
                onClick={() => onTimeToggle(slot)}
                className={`py-2 flex flex-col items-center justify-center rounded-lg border transition-all ${
                  isActive
                    ? 'bg-primary/10 text-primary border-primary'
                    : 'bg-white text-text-muted border-mid-grey hover:border-primary/50 hover:text-dark'
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider">{period}</span>
                <span className="text-xs font-semibold">{shortSlot}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Boarding and Dropping Points */}
      <div>
        <h4 className="font-bold text-text-muted text-sm mb-3 uppercase tracking-wider">Boarding Point</h4>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-primary text-sm">📍</span>
          <input 
            type="text" 
            placeholder="e.g. Kashmere Gate" 
            value={filters.boardingPoint || ''} 
            onChange={(e) => onFilterChange('boardingPoint', e.target.value)} 
            className="input-field pl-9 h-11 text-sm font-semibold text-dark" 
          />
        </div>
      </div>

      <div>
        <h4 className="font-bold text-text-muted text-sm mb-3 uppercase tracking-wider">Dropping Point</h4>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-primary text-sm">🏁</span>
          <input 
            type="text" 
            placeholder="e.g. Swargate" 
            value={filters.droppingPoint || ''} 
            onChange={(e) => onFilterChange('droppingPoint', e.target.value)} 
            className="input-field pl-9 h-11 text-sm font-semibold text-dark" 
          />
        </div>
      </div>

      {/* Price range */}
      <div>
        <h4 className="font-bold text-text-muted text-sm mb-3 uppercase tracking-wider">Price Range (₹)</h4>
        <div className="flex items-center gap-2">
          <input type="number" placeholder="Min" value={filters.minFare || ''} onChange={(event) => onFilterChange('minFare', event.target.value)} className="w-full px-3 py-2.5 bg-light-grey border border-mid-grey rounded-lg text-sm font-semibold text-dark outline-none focus:border-primary transition-colors" />
          <span className="text-text-muted font-bold">-</span>
          <input type="number" placeholder="Max" value={filters.maxFare || ''} onChange={(event) => onFilterChange('maxFare', event.target.value)} className="w-full px-3 py-2.5 bg-light-grey border border-mid-grey rounded-lg text-sm font-semibold text-dark outline-none focus:border-primary transition-colors" />
        </div>
      </div>

      {/* Star Rating */}
      <div>
        <h4 className="font-bold text-text-muted text-sm mb-3 uppercase tracking-wider">Star Rating</h4>
        <div className="flex flex-col gap-2">
          {[4, 3, 2].map(rating => (
            <label key={rating} className="flex items-center gap-3 cursor-pointer group">
              <input 
                type="radio" 
                name="starRating" 
                checked={filters.minRating === rating} 
                onChange={() => onFilterChange('minRating', rating)} 
                className="hidden" 
              />
              <div className={`w-4 h-4 rounded-full border-[4px] flex items-center justify-center transition-all ${
                filters.minRating === rating ? 'border-primary bg-white' : 'border-mid-grey bg-white group-hover:border-primary/50'
              }`} />
              <div className="flex items-center text-sm font-semibold">
                <span className="text-yellow-400 mr-1 text-base">★</span> {rating} & above
              </div>
            </label>
          ))}
          <label className="flex items-center gap-3 cursor-pointer group mt-1">
            <input 
              type="radio" 
              name="starRating" 
              checked={!filters.minRating} 
              onChange={() => onFilterChange('minRating', '')} 
              className="hidden" 
            />
            <div className={`w-4 h-4 rounded-full border-[4px] flex items-center justify-center transition-all ${
              !filters.minRating ? 'border-primary bg-white' : 'border-mid-grey bg-white group-hover:border-primary/50'
            }`} />
            <div className="flex items-center text-sm font-semibold text-text-muted">Any Rating</div>
          </label>
        </div>
      </div>

      {/* Service providers */}
      <div>
        <h4 className="font-bold text-text-muted text-sm mb-3 uppercase tracking-wider">Service Provider</h4>
        <div className="flex flex-col gap-3 max-h-56 overflow-y-auto custom-scrollbar pr-2">
          {operatorsToShow.length > 0 ? (
            operatorsToShow.map((operatorName) => (
              <label key={operatorName} className="flex items-center gap-3 cursor-pointer group">
                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                  selectedOperators.includes(operatorName) ? 'bg-primary border-primary' : 'border-mid-grey group-hover:border-primary/50'
                }`}>
                  {selectedOperators.includes(operatorName) && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <input type="checkbox" className="hidden" checked={selectedOperators.includes(operatorName)} onChange={() => onOperatorToggle(operatorName)} />
                <span className="text-sm font-semibold text-text-muted group-hover:text-dark transition-colors truncate">{operatorName}</span>
              </label>
            ))
          ) : (
            <p className="text-xs text-text-muted italic">No operators available</p>
          )}
        </div>
      </div>

    </aside>
  );
}
