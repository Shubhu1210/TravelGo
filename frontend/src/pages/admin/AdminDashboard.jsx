/**
 * AdminDashboard.jsx — Main overview page for the admin panel.
 *
 * PURPOSE:
 *   Provides a bird's-eye view of the entire platform with:
 *     - 4 stat cards: total buses, bookings, users, and revenue
 *     - A table showing the 10 most recent bookings
 *   Clicking a booking row opens the BookingDetailModel popup.
 *
 * HOW IT WORKS:
 *   1. On mount, two API calls are made in parallel (inside fetchDashboardData):
 *      - GET /admin/stats    → returns { totalBuses, totalBookings, totalUsers, totalRevenue }
 *      - GET /admin/bookings → returns the full booking list; we only use the first 10
 *   2. Both requests use the custom admin header  `x-admin-key: admin123`
 *      instead of the normal user JWT — this is how admin routes are authenticated.
 *   3. `selectedBooking` controls which booking is shown in the detail popup.
 *      Setting it to null closes the popup.
 *
 * STATES:
 *   - stats          → object with platform-wide totals
 *   - recentBookings → array of the 10 latest booking records
 *   - isLoading      → shows a pulsing placeholder while data loads
 *   - selectedBooking→ the booking opened in the detail modal (null = closed)
 */
import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import BookingDetailModel from '../../components/admin/BookingDetailModel';

export default function AdminDashboard() {
  // Aggregate platform stats shown in the 4-card grid
  const [stats, setStats] = useState({ totalBuses: 0, totalBookings: 0, totalUsers: 0, totalRevenue: 0 });
  // Latest 10 booking records for the table
  const [recentBookings, setRecentBookings] = useState([]);
  // Controls page-level loading placeholder
  const [isLoading, setIsLoading] = useState(true);
  // The booking clicked in the table — drives the detail popup
  const [selectedBooking, setSelectedBooking] = useState(null);

  // ─── Fetch dashboard data on mount ───────────────────────────────────────
  useEffect(() => {
    async function fetchDashboardData() {
      setIsLoading(true);
      try {
        // Admin requests use a custom header instead of the user JWT
        const statsRes    = await API.get('/admin/stats',    { headers: { 'x-admin-key': 'admin123' } });
        const bookingsRes = await API.get('/admin/bookings', { headers: { 'x-admin-key': 'admin123' } });
        setStats(statsRes.data);
        setRecentBookings(bookingsRes.data.slice(0, 10)); // keep only 10 most recent
      } catch (error) {
        console.error('Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    }
    fetchDashboardData();
  }, []); // empty dependency array → runs once on mount

  // ─── Loading state ───────────────────────────────────────────────────────
  if (isLoading) {
    return <div className="p-20 text-center text-text-muted font-bold animate-pulse">Scanning system records...</div>;
  }

  // Stat cards configuration — maps data fields to display labels + icons
  const statCards = [
    { label: 'Total Buses',    value: stats.totalBuses,             icon: '🚌' },
    { label: 'Total Bookings', value: stats.totalBookings,          icon: '🎫' },
    { label: 'Total Users',    value: stats.totalUsers,             icon: '👥' },
    { label: 'Total Revenue',  value: `₹ ${stats.totalRevenue}`,   icon: '💰' },
  ];

  // ─── UI ──────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-400">

      {/* Page heading */}
      <header className="flex justify-between items-end">
        <div>
          <h1 className="section-title text-4xl mb-1">Administrative Dashboard</h1>
          <p className="text-text-muted text-sm font-medium">System-wide performance overview</p>
        </div>
      </header>

      {/* ── 4-card stat grid ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <div key={stat.label} className="card p-6 flex items-center gap-5 hover:shadow-card-hover transition-all duration-200">
            {/* Large emoji icon on the left */}
            <div className="w-14 h-14 rounded-2xl bg-primary/5 flex items-center justify-center text-2xl">{stat.icon}</div>
            <div>
              <div className="text-[10px] font-black text-text-muted uppercase tracking-widest">{stat.label}</div>
              <div className="text-2xl font-black text-dark tracking-tight">{stat.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Recent Bookings table ─────────────────────────────────────────── */}
      <div className="card overflow-hidden border border-mid-grey/40">
        {/* Table header with "Latest 10" badge */}
        <div className="px-6 py-5 border-b border-light-grey flex justify-between items-center">
          <h2 className="text-lg font-black text-dark tracking-tight">Recent Bookings</h2>
          <span className="text-xs font-bold text-primary bg-primary/5 px-3 py-1 rounded-full uppercase tracking-wider">Latest 10</span>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-grey/50">
              <tr className="text-[11px] font-black text-text-muted uppercase tracking-widest border-b border-mid-grey/20">
                <th className="px-6 py-4">PNR</th>
                <th className="px-6 py-4">Passenger</th>
                <th className="px-6 py-4">Route</th>
                <th className="px-6 py-4">Fare</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-grey">
              {recentBookings.map((booking) => (
                <tr key={booking._id} className="hover:bg-light-grey/20 transition-colors group">
                  {/* Booking ID shown in primary color */}
                  <td className="px-6 py-4 text-xs font-black text-primary uppercase tracking-wider">{booking.bookingId}</td>
                  <td className="px-6 py-4">
                    {/* First passenger's name (bookings can have multiple passengers) */}
                    <div className="text-sm font-bold text-dark">{booking.passengerDetails?.[0]?.name || 'N/A'}</div>
                    {/* Account holder name */}
                    <div className="text-[10px] text-text-muted font-medium uppercase">{booking.userId?.name || 'Guest'}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-dark">{booking.from} → {booking.to}</div>
                    <div className="text-[10px] text-text-muted font-medium">{booking.journeyDate}</div>
                  </td>
                  <td className="px-6 py-4 text-sm font-black text-dark">₹ {booking.totalFare}</td>
                  <td className="px-6 py-4">
                    {/* Eye icon button — opens the booking detail popup */}
                    <button
                      onClick={() => setSelectedBooking(booking)}
                      className="p-2.5 rounded-xl hover:bg-primary/5 text-text-muted hover:text-primary transition-all group-hover:scale-105"
                    >
                      <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    </button>
                  </td>
                </tr>
              ))}

              {/* Empty table row when there are no bookings yet */}
              {recentBookings.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-20 text-center text-text-muted text-sm font-medium">No system activity detected yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking detail popup — renders as an overlay when selectedBooking is set */}
      <BookingDetailModel
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)} // null = close the popup
      />
    </div>
  );
}
