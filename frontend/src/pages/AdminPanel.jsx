/* AdminPanel.jsx — admin panel to add bus, list buses, and view bookings */
import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import { indianCities } from '../data/indianCities';
import DashboardLayout from '../components/DashboardLayout';

export default function AdminPanel() {
  const [buses, setBuses] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState({
    busName: '', busNumber: '', busType: 'Seater', from: '', to: '', departureTime: '', arrivalTime: '', duration: '', fare: 0, amenities: '', operatorName: '', rating: 4.5, seatRows: 10, seatColumns: 4
  });

  // Loads admin buses and bookings
  async function loadAdminData() {
    try {
      const resBuses = await API.get('/admin/buses');
      setBuses(resBuses.data);
      const resBookings = await API.get('/admin/bookings');
      setBookings(resBookings.data);
    } catch (err) {
      setBuses([]);
      setBookings([]);
    }
  }

  // Handles input change for add bus form
  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  // Adds a new bus using admin API
  async function handleAddBus(e) {
    e.preventDefault();
    if (form.from === form.to) {
      alert('From and To cities cannot be the same.');
      return;
    }
    try {
      const payload = {
        busName: form.busName,
        busNumber: form.busNumber,
        busType: form.busType,
        from: form.from,
        to: form.to,
        departureTime: form.departureTime,
        arrivalTime: form.arrivalTime,
        duration: form.duration,
        fare: Number(form.fare),
        amenities: form.amenities.split(',').map(a => a.trim()).filter(Boolean),
        operatorName: form.operatorName,
        rating: Number(form.rating),
        seatLayout: { rows: Number(form.seatRows), columns: Number(form.seatColumns) }
      };
      await API.post('/buses', payload);
      alert('Bus added successfully!');
      setForm({ busName: '', busNumber: '', busType: 'Seater', from: '', to: '', departureTime: '', arrivalTime: '', duration: '', fare: 0, amenities: '', operatorName: '', rating: 4.5, seatRows: 10, seatColumns: 4 });
      loadAdminData();
    } catch (err) {
      alert('Failed to add bus. Please check inputs.');
    }
  }

  // Deletes (deactivates) a bus
  async function handleDeleteBus(id) {
    if (!confirm('Are you sure you want to delete this bus?')) return;
    try {
      await API.delete(`/buses/${id}`);
      loadAdminData();
      alert('Bus deleted successfully.');
    } catch (err) {
      alert('Delete failed.');
    }
  }

  useEffect(() => { loadAdminData(); }, []);

  return (
    <DashboardLayout>
      <div className="admin-panel">
        <h2>Admin Panel</h2>
      <section className="admin-section">
        <h3>Add New Bus</h3>
        <form onSubmit={handleAddBus} className="admin-form">
          <input name="busName" placeholder="Bus Name" value={form.busName} onChange={handleChange} required />
          <input name="busNumber" placeholder="Bus Number" value={form.busNumber} onChange={handleChange} required />
          <select name="busType" value={form.busType} onChange={handleChange}>
            <option>Seater</option>
            <option>Semi-Sleeper</option>
            <option>Sleeper</option>
          </select>
          <input name="operatorName" placeholder="Operator Name" value={form.operatorName} onChange={handleChange} required />
          <select name="from" value={form.from} onChange={handleChange} required>
            <option value="">Select From City</option>
            {indianCities.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
          <select name="to" value={form.to} onChange={handleChange} required>
            <option value="">Select To City</option>
            {indianCities.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
          <input name="departureTime" placeholder="Departure Time (HH:MM)" value={form.departureTime} onChange={handleChange} required />
          <input name="arrivalTime" placeholder="Arrival Time (HH:MM)" value={form.arrivalTime} onChange={handleChange} required />
          <input name="duration" placeholder="Duration (hours)" value={form.duration} onChange={handleChange} required />
          <input name="fare" placeholder="Fare" type="number" value={form.fare} onChange={handleChange} required />
          <input name="amenities" placeholder="Amenities (comma separated)" value={form.amenities} onChange={handleChange} />
          <input name="rating" placeholder="Rating" type="number" step="0.1" value={form.rating} onChange={handleChange} />
          <input name="seatRows" placeholder="Seat Rows" type="number" value={form.seatRows} onChange={handleChange} />
          <input name="seatColumns" placeholder="Seat Columns" type="number" value={form.seatColumns} onChange={handleChange} />
        </form>
      </section>

      <section className="admin-section">
        <h3>All Buses</h3>
        <div className="bus-list">
          {buses.map(b => (
            <div key={b._id} className="bus-item">
              <p><strong>{b.busName} ({b.busNumber})</strong> - {b.operatorName}</p>
              <p>Route: {b.from} → {b.to} | Fare: ₹{b.fare} | Seats: {b.availableSeats}/{b.totalSeats}</p>
              <button onClick={() => handleDeleteBus(b._id)}>Delete</button>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-section">
        <h3>All Bookings</h3>
        <div className="booking-list">
          {bookings.map(b => (
            <div key={b.bookingId} className="booking-item">
              <p><strong>Booking ID:</strong> {b.bookingId}</p>
              <p><strong>User:</strong> {b.userId?.email || 'N/A'}</p>
              <p><strong>Route:</strong> {b.from} → {b.to} | <strong>Seats:</strong> {b.selectedSeats.join(', ')}</p>
              <p><strong>Status:</strong> {b.bookingStatus}</p>
            </div>
          ))}
        </div>
      </section>
      </div>
    </DashboardLayout>
  );
}