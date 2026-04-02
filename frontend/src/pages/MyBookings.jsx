/**
 * MyBookings.jsx — User's personal booking history and management page.
 *
 * PURPOSE:
 *   Shows all bus bookings made by the currently logged-in user.
 *   For each booking, the user can:
 *     - View their ticket (opens the BookingConfirmation page)
 *     - Cancel an upcoming booking (only shown for future journeys)
 *
 * HOW IT WORKS:
 *   1. On mount, `loadBookings()` calls GET /api/bookings/my-bookings.
 *      The backend uses the JWT token (set by axios interceptor) to identify
 *      the logged-in user and return only their bookings.
 *   2. `getStatusDisplay()` calculates the booking's status label:
 *      - "Cancelled" → if bookingStatus is 'cancelled'
 *      - "Upcoming"  → if the journey date is today or in the future
 *      - "Completed" → if the journey date has already passed
 *   3. `cancelBooking()` calls PUT /api/bookings/:id/cancel, then reloads the list.
 *
 * STATES:
 *   - bookings  → array of the user's booking records from the backend
 *   - loading   → controls the spinner shown while fetching
 *
 * LAYOUT:
 *   Uses <DashboardLayout> which adds top padding to clear the fixed header.
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import API from '../api/axios';
import DashboardLayout from '../components/DashboardLayout';

export default function MyBookings() {
  // Holds the list of all bookings returned from the server
  const [bookings, setBookings] = useState([]);
  // Shows a spinner while the network request is in-flight
  const [loading, setLoading] = useState(true);

  // ─── Fetch all bookings for the logged-in user ───────────────────────────
  async function loadBookings() {
    try {
      const res = await API.get('/bookings/my-bookings'); // JWT auto-attached by axios interceptor
      setBookings(res.data);
    } catch (err) {
      setBookings([]); // clear state on error (user sees empty state)
    } finally {
      setLoading(false); // always hide the spinner when done
    }
  }

  // ─── Cancel a booking ────────────────────────────────────────────────────
  async function cancelBooking(bookingId) {
    // Ask for confirmation before making a destructive API call
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    try {
      await API.put(`/bookings/${bookingId}/cancel`); // marks booking as 'cancelled' in DB
      loadBookings(); // refresh the list to reflect the new status
    } catch (err) {
      alert('Cancellation failed. Please try again.');
    }
  }

  // Load bookings when the component first mounts
  useEffect(() => { loadBookings(); }, []);

  // ─── Helper: determine which status label/color to use ──────────────────
  /**
   * Returns an object { label, color } used to style the status badge on each card.
   * Logic:
   *   - 'cancelled' bookings always show as "Cancelled" (red)
   *   - Future journey dates → "Upcoming" (green)
   *   - Past journey dates   → "Completed" (grey)
   */
  const getStatusDisplay = (booking) => {
    if (booking.bookingStatus === 'cancelled') {
      return { label: 'Cancelled', color: 'bg-red-50 text-red-600 border border-red-200' };
    }

    // Compare journey date to today (ignoring time component)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const journeyDate = new Date(booking.journeyDate);

    if (journeyDate >= today) {
      return { label: 'Upcoming',  color: 'bg-green-50 text-green-700 border border-green-200' };
    } else {
      return { label: 'Completed', color: 'bg-mid-grey/30 text-text-muted border border-mid-grey/50' };
    }
  };

  // ─── UI ──────────────────────────────────────────────────────────────────
  return (
    <DashboardLayout>
      {/* Page header + "Book New Ticket" shortcut button */}
      <div className="mb-8 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-dark tracking-tight">My Bookings</h1>
          <p className="text-text-muted mt-1 text-sm font-medium">View and manage all your bus ticket bookings.</p>
        </div>
        <Link to="/buses" className="btn-primary text-sm px-5 py-2 shadow-sm">Book New Ticket</Link>
      </div>

      {/* ── Loading state: spinning circle ─────────────────────────────── */}
      {loading ? (
        <div className="flex justify-center items-center py-24">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>

      /* ── Empty state: no bookings found ────────────────────────────── */
      ) : bookings.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-card border border-mid-grey flex flex-col items-center justify-center py-24 gap-4"
        >
          <span className="text-6xl grayscale opacity-70">🎫</span>
          <h3 className="text-xl font-extrabold text-dark">No bookings yet</h3>
          <p className="text-text-muted text-sm font-medium">Book your first bus ticket and it'll appear here.</p>
          <Link to="/buses" className="btn-primary mt-4 shadow-primary/20 shadow-lg">Start Exploring Routes</Link>
        </motion.div>

      /* ── Populated state: list of booking cards ─────────────────────── */
      ) : (
        <div className="flex flex-col gap-6">
          {bookings.map((b, i) => {
            const statusParams = getStatusDisplay(b);
            // Only "Upcoming" bookings show the Cancel button
            const isUpcoming = statusParams.label === 'Upcoming';

            return (
              // Staggered entrance: each card fades in slightly after the previous one
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={b.bookingId}
                className="bg-white rounded-2xl shadow-sm hover:shadow-lg border border-mid-grey p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-all duration-300"
              >

                {/* ── Left side: booking details ──────────────────────── */}
                <div className="flex-1 flex flex-col gap-3">

                  {/* Booking ID badge + Status badge */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest bg-light-grey text-text-muted px-2.5 py-1 rounded-md border border-mid-grey/60">
                      ID: {b.bookingId}
                    </span>
                    <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-md shadow-sm ${statusParams.color}`}>
                      {statusParams.label}
                    </span>
                  </div>

                  {/* Route heading: "Mumbai → Pune" */}
                  <div className="flex flex-col gap-0.5 mt-1">
                    <h3 className="text-xl font-extrabold text-dark tracking-tight flex items-center gap-3">
                      {b.from} <span className="text-primary opacity-60 text-sm">→</span> {b.to}
                    </h3>

                    {/* Bus details (only shown if the bus record still exists in the DB) */}
                    {b.busId ? (
                      <p className="text-[13px] font-semibold text-text-muted flex items-center gap-1.5 mb-1.5">
                        <span className="text-dark font-extrabold">{b.busId.operatorName}</span>
                        <span className="opacity-50">•</span>
                        <span>{b.busId.busName}</span>
                        <span className="opacity-50">•</span>
                        <span className="bg-light-grey border border-mid-grey/50 px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wider">{b.busId.busType}</span>
                      </p>
                    ) : (
                      // Fallback if the bus was deleted from the fleet after booking
                      <p className="text-xs text-text-muted italic mb-1.5">Bus details unavailable (Route updated)</p>
                    )}
                  </div>

                  {/* Journey date, seat count, and total fare in a flex row */}
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-muted font-semibold mt-1">
                    {/* Journey date formatted as "Mon, Jan 1, 2026" */}
                    <span className="flex items-center gap-1.5">
                      <svg className="w-4 h-4 text-primary/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                      {new Date(b.journeyDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    {/* Seat numbers: e.g. "2 Seat(s) • 3A, 3B" */}
                    <span className="flex items-center gap-1.5">
                      <svg className="w-4 h-4 text-primary/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                      {b.selectedSeats?.length || 1} Seat(s) • {b.selectedSeats?.join(', ')}
                    </span>
                    {/* Total amount paid */}
                    <span className="flex items-center gap-1.5 font-extrabold text-dark">
                      <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2z" /></svg>
                      ₹{b.totalFare}
                    </span>
                  </div>
                </div>

                {/* ── Right side: action buttons ──────────────────────── */}
                <div className="flex md:flex-col sm:flex-row flex-col gap-3 shrink-0 lg:w-48 pt-4 lg:pt-0 border-t border-mid-grey lg:border-none">

                  {b.bookingStatus === 'cancelled' ? (
                    /* Cancelled state: no view ticket, just a informational notice */
                    <div className="w-full text-center bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                      <div className="text-xs font-extrabold text-red-500 uppercase tracking-widest mb-1">Booking Cancelled</div>
                      <p className="text-[10px] text-red-400 font-medium leading-snug">Refund (if applicable) will be processed within 7 working days.</p>
                    </div>
                  ) : (
                    /* Active booking: show View Ticket link */
                    <Link
                      to={`/booking-confirmation/${b.bookingId}`}
                      className="w-full btn-outline text-center text-xs py-2.5 font-bold hover:bg-dark hover:text-white"
                    >
                      View Ticket
                    </Link>
                  )}

                  {/* Cancel Booking: only visible for upcoming (future) bookings */}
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