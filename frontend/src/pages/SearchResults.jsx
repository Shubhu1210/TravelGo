// SearchResults.jsx — fetches buses for a route and shows filtered results
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import API from '../api/axios';
import FilterSidebar from '../components/FilterSidebar';
import BusCard from '../components/BusCard';

/**
 * Converts a time string (12h or 24h) to total minutes since midnight.
 * Examples:
 *   "10:00 AM" → 600
 *   "2:00 PM"  → 840   (correctly > 600, unlike a raw string compare)
 *   "18:30"    → 1110
 */
function timeToMinutes(timeString) {
  if (!timeString) return 0;
  const upper = timeString.trim().toUpperCase();
  const isAMPM = upper.endsWith('AM') || upper.endsWith('PM');

  if (isAMPM) {
    const [timePart, modifier] = upper.split(' ');
    let [h, m] = timePart.split(':').map(Number);
    if (modifier === 'AM' && h === 12) h = 0;
    if (modifier === 'PM' && h !== 12) h += 12;
    return h * 60 + (m || 0);
  }
  // 24-hour format
  const [h, m] = upper.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export default function SearchResults() {
  const searchParams = new URLSearchParams(useLocation().search);
  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';
  const departureDate = searchParams.get('departureDate') || '';
  const returnDate = searchParams.get('returnDate') || '';
  const isReturnLeg = searchParams.get('isReturnLeg') === 'true';

  const [allBuses, setAllBuses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({ busType: '', minFare: '', maxFare: '', sortBy: 'cheapest' });
  const [selectedOperators, setSelectedOperators] = useState([]);
  const [selectedTimes, setSelectedTimes] = useState([]);

  // Fetch buses from the backend whenever the search route changes
  useEffect(() => {
    async function fetchBuses() {
      setIsLoading(true);
      try {
        const response = await API.get('/buses/search', { params: { from, to, departureDate } });
        // Defensive: Ensure response.data is an array
        setAllBuses(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        setAllBuses([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchBuses();
  }, [from, to, departureDate]);

  function handleFilterChange(filterName, value) {
    setFilters((previous) => ({ ...previous, [filterName]: value }));
  }

  function handleOperatorToggle(operatorName) {
    const alreadySelected = selectedOperators.includes(operatorName);
    if (alreadySelected) {
      setSelectedOperators(selectedOperators.filter((name) => name !== operatorName));
    } else {
      setSelectedOperators([...selectedOperators, operatorName]);
    }
  }

  function handleTimeToggle(slot) {
    const alreadySelected = selectedTimes.includes(slot);
    if (alreadySelected) {
      setSelectedTimes(selectedTimes.filter((time) => time !== slot));
    } else {
      setSelectedTimes([...selectedTimes, slot]);
    }
  }

  function handleClearAll() {
    setFilters({ busType: '', minFare: '', maxFare: '', sortBy: 'cheapest' });
    setSelectedOperators([]);
    setSelectedTimes([]);
  }

  // Apply filters and sort on top of the raw bus list from the backend
  // Apply filters and sort on top of the raw bus list from the backend
  function getFilteredBuses() {
    let result = [...allBuses];

    if (filters.busType === 'AC') result = result.filter((bus) => bus.amenities && bus.amenities.includes('AC'));
    if (filters.busType === 'NON AC') result = result.filter((bus) => !bus.amenities || !bus.amenities.includes('AC'));
    if (filters.busType === 'Sleeper') result = result.filter((bus) => bus.busType === 'Sleeper');
    if (filters.busType === 'Seater') result = result.filter((bus) => bus.busType === 'Seater' || bus.busType === 'Semi-Sleeper');

    if (filters.minRating) result = result.filter((bus) => bus.rating >= filters.minRating);

    if (selectedTimes.length > 0) {
      result = result.filter((bus) => {
        if (!bus.departureTime) return false;
        const minutes = timeToMinutes(bus.departureTime);
        const hour = Math.floor(minutes / 60);

        return selectedTimes.some((slot) => {
          if (slot.includes('12am-8am')  && hour >= 0  && hour < 8)  return true;
          if (slot.includes('8am-12pm')  && hour >= 8  && hour < 12) return true;
          if (slot.includes('12pm-4pm')  && hour >= 12 && hour < 16) return true;
          if (slot.includes('4pm-8pm')   && hour >= 16 && hour < 20) return true;
          if (slot.includes('8pm-12am')  && hour >= 20 && hour < 24) return true;
          return false;
        });
      });
    }

    if (filters.minFare) result = result.filter((bus) => bus.fare >= Number(filters.minFare));
    if (filters.maxFare) result = result.filter((bus) => bus.fare <= Number(filters.maxFare));

    if (selectedOperators.length > 0) {
      result = result.filter((bus) => selectedOperators.includes(bus.operatorName));
    }

    if (filters.sortBy === 'cheapest')  result.sort((a, b) => a.fare - b.fare);
    if (filters.sortBy === 'fastest')   result.sort((a, b) => parseFloat(a.duration) - parseFloat(b.duration));
    if (filters.sortBy === 'rating')    result.sort((a, b) => b.rating - a.rating);
    if (filters.sortBy === 'earliest')  result.sort((a, b) => timeToMinutes(a.departureTime) - timeToMinutes(b.departureTime));
    if (filters.sortBy === 'latest')    result.sort((a, b) => timeToMinutes(b.departureTime) - timeToMinutes(a.departureTime));

    return result;
  }

  const visibleBuses = getFilteredBuses();
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Extract unique operator names from the current search results for the filter sidebar
  const uniqueOperators = [...new Set((allBuses || []).map((bus) => bus?.operatorName))].filter(Boolean).sort();

  const sortOptions = [
    { id: 'cheapest', label: 'Cheapest' },
    { id: 'fastest', label: 'Fastest' },
    { id: 'rating', label: 'Top Rated' },
    { id: 'earliest', label: 'Earliest Departure' },
    { id: 'latest', label: 'Latest Departure' },
  ];

  return (
    <div className="min-h-screen bg-light-grey pt-20 pb-12 font-sans">

      {/* Dark header strip showing the route and result count */}
      <div className="bg-dark text-white pt-8 pb-14 mb-8 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-dark to-dark/80 z-0"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="text-3xl sm:text-5xl font-black flex flex-wrap items-center gap-x-4 tracking-tighter">
              {from || 'Any'} <span className="text-primary text-2xl font-bold">→</span> {to || 'Any'}
              {isReturnLeg && (
                <span className="text-sm font-extrabold bg-white/20 px-3 py-1.5 mt-1 sm:mt-0 rounded-lg text-white tracking-widest uppercase border border-white/30 shadow-sm">
                  Return Trip
                </span>
              )}
            </h1>
            <p className="text-white/80 mt-2 text-base font-bold tracking-wide">
              {departureDate ? new Date(departureDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : 'Any Date'}
              <span className="mx-3 opacity-30">|</span> <span className="text-primary">{visibleBuses.length}</span> Buses Found
            </p>
          </div>
          
          <div className="flex gap-3">
            <button onClick={() => setIsMobileFilterOpen(true)} className="lg:hidden flex-1 btn-outline border-white/30 text-white hover:bg-white hover:text-dark px-5 py-2.5 rounded-xl font-bold">
              Filters
            </button>
            <Link to="/" className="flex-1 text-center btn-primary text-white px-6 py-2.5 rounded-xl font-bold shadow-md shadow-primary/20">
              Modify
            </Link>
          </div>
        </div>
      </div>

      {/* Main content: filter sidebar + bus listing */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row gap-6 lg:gap-8 -mt-16 relative z-10">

        {/* Desktop Sidebar */}
        <div className="hidden lg:block w-72 shrink-0">
          <div className="bg-white rounded-2xl shadow-card p-6 border border-mid-grey/40 sticky top-24">
            <FilterSidebar
              filters={filters}
              selectedOperators={selectedOperators}
              selectedTimes={selectedTimes}
              availableOperators={uniqueOperators}
              onFilterChange={handleFilterChange}
              onOperatorToggle={handleOperatorToggle}
              onTimeToggle={handleTimeToggle}
              onClearAll={handleClearAll}
            />
          </div>
        </div>

        {/* Mobile Filter Drawer */}
        <AnimatePresence>
          {isMobileFilterOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setIsMobileFilterOpen(false)}
                className="fixed inset-0 bg-dark/60 backdrop-blur-sm z-50 lg:hidden"
              />
              <motion.div 
                initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 p-6 max-h-[85vh] overflow-y-auto lg:hidden shadow-2xl"
              >
                <div className="w-12 h-1.5 bg-mid-grey/50 rounded-full mx-auto mb-6"></div>
                <FilterSidebar
                  filters={filters}
                  selectedOperators={selectedOperators}
                  selectedTimes={selectedTimes}
                  availableOperators={uniqueOperators}
                  onFilterChange={handleFilterChange}
                  onOperatorToggle={handleOperatorToggle}
                  onTimeToggle={handleTimeToggle}
                  onClearAll={handleClearAll}
                />
                <button onClick={() => setIsMobileFilterOpen(false)} className="w-full btn-primary mt-6 py-3 text-base shadow-lg shadow-primary/20">
                  Apply Filters
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <main className="flex-1">
          {/* Sort bar */}
          <div className="card p-2 px-3 flex items-center gap-2 overflow-x-auto no-scrollbar mb-6">
            <span className="text-xs font-semibold text-text-muted uppercase tracking-wide px-2 shrink-0">Sort By:</span>
            {sortOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => handleFilterChange('sortBy', option.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors shrink-0 ${
                  filters.sortBy === option.id ? 'bg-primary/10 text-primary' : 'bg-transparent text-text-muted hover:bg-mid-grey hover:text-dark'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {/* Loading skeletons */}
          {isLoading && (
            <div className="flex flex-col gap-4">
              {[1, 2, 3].map((index) => (
                <div key={index} className="card p-6 h-40 animate-pulse flex flex-col justify-between">
                  <div className="h-4 bg-mid-grey rounded w-1/4" />
                  <div className="h-8 bg-mid-grey rounded w-full mt-4" />
                  <div className="h-4 bg-mid-grey rounded w-1/3 mt-4" />
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!isLoading && visibleBuses.length === 0 && (
            <div className="card text-center p-12">
              <div className="text-5xl mb-4">🚌</div>
              <h3 className="section-title text-xl mb-2">No buses found</h3>
              <p className="text-text-muted text-sm">Try adjusting your filters or search criteria.</p>
              <button onClick={handleClearAll} className="mt-6 btn-outline">Clear Filters</button>
            </div>
          )}

          {/* Bus results */}
          {!isLoading && visibleBuses.length > 0 && (
            <div className="flex flex-col gap-4">
              <AnimatePresence>
                {visibleBuses.map((bus, index) => (
                  <BusCard key={bus._id} bus={bus} departureDate={departureDate} returnDate={returnDate} isReturnLeg={isReturnLeg} animationDelay={index * 0.05} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}