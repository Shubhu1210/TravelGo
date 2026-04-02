/**
 * BusFormModel.jsx — Modal form for adding or editing a bus in the admin panel.
 *
 * PURPOSE:
 *   Used by AdminBuses to create new buses or update existing ones.
 *   Handles:
 *     - Fetching the unique city list from the backend (for the From/To dropdowns)
 *     - Time format conversion: browser <input type="time"> uses 24h format,
 *       but the database stores times in 12h AM/PM format (e.g. "10:30 PM").
 *     - Amenities multi-select using toggle buttons
 *
 * PROPS:
 *   - isOpen    → boolean controlling visibility (renders nothing when false)
 *   - bus       → the bus to edit (null = adding a new bus)
 *   - onSave    → called with the final form data when the admin clicks "Submit"
 *   - onCancel  → called when the admin clicks "Cancel"
 *
 * KEY BEHAVIOUR:
 *   - When `bus` is provided (edit mode), the form is pre-filled with its values.
 *   - Departure and arrival times are converted to 24h on load (for the time picker)
 *     and back to 12h AM/PM before calling onSave (for database compatibility).
 */
import React, { useState, useEffect } from 'react';
import API from '../../api/axios';

const AMENITIES_OPTIONS = ['WiFi', 'USB Charging', 'Water Bottle', 'Blanket', 'Pillow', 'AC'];

export default function BusFormModel({ isOpen, bus, onSave, onCancel }) {
  const [cities, setCities] = useState([]);
  const [formData, setFormData] = useState({
    operatorName: '', busType: 'Seater', from: '', to: '',
    departureTime: '', arrivalTime: '', totalSeats: 40,
    baseFare: 0, originalPrice: 0, discountedPrice: 0,
    travelDate: '', routeCode: '', rating: 4.5, amenities: []
  });

  // Convert 12h AM/PM format (DB) to 24h format (Input)
  function to24h(time12h) {
    if (!time12h) return '';
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');
    if (hours === '12') hours = '00';
    if (modifier === 'PM') hours = parseInt(hours, 10) + 12;
    return `${hours.toString().padStart(2, '0')}:${minutes}`;
  }

  // Convert 24h format (Input) to 12h AM/PM format (DB)
  function to12h(time24h) {
    if (!time24h) return '';
    let [hours, minutes] = time24h.split(':');
    const modifier = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours}:${minutes} ${modifier}`;
  }

  // Fetch unique cities for the dropdown
  useEffect(() => {
    async function fetchCities() {
      try {
        const res = await API.get('/admin/cities', { headers: { 'x-admin-key': 'admin123' } });
        setCities(res.data);
      } catch (err) {
        console.error('Failed to load cities');
      }
    }
    if (isOpen) fetchCities();
  }, [isOpen]);

  // Load existing bus data if editing
  useEffect(() => {
    if (bus) {
      setFormData({ 
        ...bus, 
        baseFare: bus.fare || 0,
        departureTime: to24h(bus.departureTime),
        arrivalTime: to24h(bus.arrivalTime)
      });
    } else {
      setFormData({ 
        operatorName: '', busType: 'Seater', from: '', to: '',
        departureTime: '', arrivalTime: '', totalSeats: 40,
        baseFare: 0, originalPrice: 0, discountedPrice: 0,
        travelDate: '', routeCode: '', rating: 4.5, amenities: []
      });
    }
  }, [bus, isOpen]);

  function handleChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  function handleAmenityToggle(amenity) {
    const currentList = formData.amenities || [];
    if (currentList.includes(amenity)) {
      setFormData({ ...formData, amenities: currentList.filter(a => a !== amenity) });
    } else {
      setFormData({ ...formData, amenities: [...currentList, amenity] });
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    // Convert times back to 12h format for DB compliance
    const finalData = {
      ...formData,
      departureTime: to12h(formData.departureTime),
      arrivalTime: to12h(formData.arrivalTime),
      fare: formData.baseFare // ensure fare field is synced
    };
    onSave(finalData);
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-dark/60 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-8 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
        <h3 className="text-2xl font-black text-dark tracking-tight mb-8">
          {bus ? 'Edit Fleet Record' : 'Add New Bus'}
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 ml-1">Operator Name</label>
              <input type="text" value={formData.operatorName} onChange={e => handleChange('operatorName', e.target.value)} className="w-full bg-light-grey border border-mid-grey rounded-xl px-4 py-2.5 text-sm font-semibold outline-none focus:border-primary" required />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 ml-1">Bus Type</label>
              <select value={formData.busType} onChange={e => handleChange('busType', e.target.value)} className="w-full bg-light-grey border border-mid-grey rounded-xl px-4 py-2.5 text-sm font-semibold outline-none focus:border-primary">
                <option value="Seater">Seater</option><option value="Sleeper">Sleeper</option><option value="Semi-Sleeper">Semi-Sleeper</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5 text-dark">
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 ml-1">From City</label>
              <select 
                value={formData.from} 
                onChange={e => handleChange('from', e.target.value)} 
                className="w-full bg-light-grey border border-mid-grey rounded-xl px-4 py-2.5 text-sm font-semibold outline-none focus:border-primary"
                required
              >
                <option value="">Select city</option>
                {cities.map(city => <option key={city} value={city}>{city}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 ml-1">To City</label>
              <select 
                value={formData.to} 
                onChange={e => handleChange('to', e.target.value)} 
                className="w-full bg-light-grey border border-mid-grey rounded-xl px-4 py-2.5 text-sm font-semibold outline-none focus:border-primary"
                required
              >
                <option value="">Select city</option>
                {cities.map(city => <option key={city} value={city}>{city}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 ml-1">Departure Time</label>
              <input 
                type="time" 
                value={formData.departureTime} 
                onChange={e => handleChange('departureTime', e.target.value)} 
                className="w-full bg-light-grey border border-mid-grey rounded-xl px-4 py-2.5 text-sm font-semibold outline-none focus:border-primary" 
                required 
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 ml-1">Arrival Time</label>
              <input 
                type="time" 
                value={formData.arrivalTime} 
                onChange={e => handleChange('arrivalTime', e.target.value)} 
                className="w-full bg-light-grey border border-mid-grey rounded-xl px-4 py-2.5 text-sm font-semibold outline-none focus:border-primary" 
                required 
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4 pt-4 border-t border-mid-grey/20">
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 ml-1">Base Fare</label>
              <input type="number" value={formData.baseFare} onChange={e => handleChange('baseFare', e.target.value)} className="w-full bg-light-grey border border-mid-grey rounded-xl px-4 py-2.5 text-sm font-bold text-primary outline-none focus:border-primary" required />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 ml-1">Original Price</label>
              <input type="number" value={formData.originalPrice} onChange={e => handleChange('originalPrice', e.target.value)} className="w-full bg-light-grey border border-mid-grey rounded-xl px-4 py-2.5 text-sm font-semibold outline-none focus:border-primary" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 ml-1">Discounted</label>
              <input type="number" value={formData.discountedPrice} onChange={e => handleChange('discountedPrice', e.target.value)} className="w-full bg-light-grey border border-mid-grey rounded-xl px-4 py-2.5 text-sm font-semibold outline-none focus:border-primary" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 ml-1">Total Seats</label>
              <input type="number" value={formData.totalSeats} onChange={e => handleChange('totalSeats', e.target.value)} className="w-full bg-light-grey border border-mid-grey rounded-xl px-4 py-2.5 text-sm font-semibold outline-none focus:border-primary" required />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-3 ml-1">Amenities</label>
            <div className="flex flex-wrap gap-2">
              {AMENITIES_OPTIONS.map(opt => (
                <button key={opt} type="button" onClick={() => handleAmenityToggle(opt)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${formData.amenities?.includes(opt) ? 'bg-primary text-white border-primary' : 'bg-white text-dark border-mid-grey'}`}>
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-6">
            <button type="button" onClick={onCancel} className="flex-1 px-4 py-3 text-sm font-bold text-dark bg-light-grey rounded-xl hover:bg-mid-grey transition-all">Cancel</button>
            <button type="submit" className="flex-1 px-4 py-3 text-sm font-bold text-white bg-primary rounded-xl hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all">Submit Details</button>
          </div>
        </form>
      </div>
    </div>
  );
}
