import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import API from '../api/axios';
import DashboardLayout from '../components/DashboardLayout';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadBookings() {
    try {
      const res = await API.get('/bookings/my-bookings');
      setBookings(res.data);
    } catch (err) {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }

  async function cancelBooking(bookingId) {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await API.put(`/bookings/${bookingId}/cancel`);
      loadBookings();
    } catch (err) {
      alert('Cancellation failed. Please try again.');
    }
  }

  useEffect(() => { loadBookings(); }, []);

  const getStatusDisplay = (booking) => {
    if (booking.bookingStatus === 'cancelled') {
      return { label: 'Cancelled', color: 'bg-red-50 text-red-600 border border-red-200' };
    }
    const today = new Date();
    today.setHours(0,0,0,0);
    const journeyDate = new Date(booking.journeyDate);
    
    if (journeyDate >= today) {
      return { label: 'Upcoming', color: 'bg-green-50 text-green-700 border border-green-200' };
    } else {
      return { label: 'Completed', color: 'bg-mid-grey/30 text-text-muted border border-mid-grey/50' };
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-8 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-dark tracking-tight">My Bookings</h1>
          <p className="text-text-muted mt-1 text-sm font-medium">View and manage all your bus ticket bookings.</p>
        </div>
        <Link to="/buses" className="btn-primary text-sm px-5 py-2 shadow-sm">Book New Ticket</Link>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-24">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : bookings.length === 0 ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-2xl shadow-card border border-mid-grey flex flex-col items-center justify-center py-24 gap-4">
          <span className="text-6xl grayscale opacity-70">🎫</span>
          <h3 className="text-xl font-extrabold text-dark">No bookings yet</h3>
          <p className="text-text-muted text-sm font-medium">Book your first bus ticket and it'll appear here.</p>
          <Link to="/buses" className="btn-primary mt-4 shadow-primary/20 shadow-lg">Start Exploring Routes</Link>
        </motion.div>
      ) : (
        <div className="flex flex-col gap-6">
          {bookings.map((b, i) => {
            const statusParams = getStatusDisplay(b);
            const isUpcoming = statusParams.label === 'Upcoming';

            return (
              <motion.div
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                key={b.bookingId}
                className="bg-white rounded-2xl shadow-sm hover:shadow-lg border border-mid-grey p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-all duration-300"
              >
                {/* Left side info */}
                <div className="flex-1 flex flex-col gap-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest bg-light-grey text-text-muted px-2.5 py-1 rounded-md border border-mid-grey/60">
                      ID: {b.bookingId}
                    </span>
                    <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-md shadow-sm ${statusParams.color}`}>
                      {statusParams.label}
                    </span>
                  </div>

                  <div className="flex flex-col gap-0.5 mt-1">
                    <h3 className="text-xl font-extrabold text-dark tracking-tight flex items-center gap-3">
                      {b.from} <span className="text-primary opacity-60 text-sm">→</span> {b.to}
                    </h3>
                    
                    {b.busId ? (
                      <p className="text-[13px] font-semibold text-text-muted flex items-center gap-1.5 mb-1.5">
                        <span className="text-dark font-extrabold">{b.busId.operatorName}</span>
                        <span className="opacity-50">•</span>
                        <span>{b.busId.busName}</span>
                        <span className="opacity-50">•</span>
                        <span className="bg-light-grey border border-mid-grey/50 px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wider">{b.busId.busType}</span>
                      </p>
                    ) : (
                      <p className="text-xs text-text-muted italic mb-1.5">Bus details unavailable (Route updated)</p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-muted font-semibold mt-1">
                    <span className="flex items-center gap-1.5"><svg className="w-4 h-4 text-primary/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> {new Date(b.journeyDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    <span className="flex items-center gap-1.5"><svg className="w-4 h-4 text-primary/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg> {b.selectedSeats?.length || 1} Seat(s) • {b.selectedSeats?.join(', ')}</span>
                    <span className="flex items-center gap-1.5 font-extrabold text-dark"><svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2z" /></svg> ₹{b.totalFare}</span>
                  </div>
                </div>

                {/* Right side buttons */}
                <div className="flex md:flex-col sm:flex-row flex-col gap-3 shrink-0 lg:w-48 pt-4 lg:pt-0 border-t border-mid-grey lg:border-none">
                  <Link 
                    to={`/booking-confirmation/${b.bookingId}`}
                    className="w-full btn-outline text-center text-xs py-2.5 font-bold hover:bg-dark hover:text-white"
                  >
                    View Ticket
                  </Link>
                  {isUpcoming && (
                    <button
                      onClick={() => cancelBooking(b.bookingId)}
                      className="w-full btn-outline text-center text-xs py-2.5 font-bold text-red-500 border-red-200 hover:bg-red-50 hover:border-red-300 transition-colors"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}