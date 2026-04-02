/**
 * AdminBookings.jsx — Reservation logs management page for the admin panel.
 *
 * PURPOSE:
 *   Lets admins view ALL bookings in the system, search by PNR or username,
 *   filter by status (confirmed / completed / cancelled), and change a booking's status.
 *
 * HOW IT WORKS:
 *   1. On mount, all bookings are fetched from GET /admin/bookings.
 *   2. Filtering is done entirely on the frontend (no extra API calls):
 *      - `searchQuery` → filters by bookingId OR userId.name (case-insensitive)
 *      - `statusFilter` → shows only bookings with the selected status
 *   3. Clicking any table row opens the BookingDetailModel popup where the admin
 *      can also manually change the booking's status (confirmed / cancelled / completed).
 *   4. `handleStatusChange()` calls PATCH /admin/bookings/:id/status, then refreshes the list.
 *
 * STATES:
 *   - bookings         → full list of all system bookings
 *   - isLoading        → controls loading indicator
 *   - searchQuery      → text in the search bar
 *   - statusFilter     → selected status dropdown value ('all', 'confirmed', etc.)
 *   - selectedBooking  → booking shown in the detail popup (null = closed)
 */
import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import BookingDetailModel from '../../components/admin/BookingDetailModel';

export default function AdminBookings() {
  const [bookings, setBookings]               = useState([]);
  const [isLoading, setIsLoading]             = useState(true);
  const [searchQuery, setSearchQuery]         = useState('');
  const [statusFilter, setStatusFilter]       = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [page, setPage]                       = useState(1);
  const [totalPages, setTotalPages]           = useState(1);
  const limit = 10;

  // React to search and status changes (debounced)
  useEffect(() => {
    const delay = setTimeout(() => {
      setPage(1);
      fetchBookings(1, searchQuery, statusFilter);
    }, 500);
    return () => clearTimeout(delay);
  }, [searchQuery, statusFilter]);

  // React to page changes
  useEffect(() => {
    fetchBookings(page, searchQuery, statusFilter);
  }, [page]);

  // ─── API helpers ─────────────────────────────────────────────────────────

  async function fetchBookings(currentPage = page, currentSearch = searchQuery, currentStatus = statusFilter) {
    setIsLoading(true);
    try {
      const res = await API.get('/admin/bookings', { 
        headers: { 'x-admin-key': 'admin123' },
        params: { page: currentPage, limit, search: currentSearch, status: currentStatus }
      });
      setBookings(res.data.bookings || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error('Fetch failed');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleStatusChange(id, newStatus) {
    try {
      await API.patch(`/admin/bookings/${id}/status`, { bookingStatus: newStatus }, { headers: { 'x-admin-key': 'admin123' } });
      fetchBookings();           // refresh table to show new status
      setSelectedBooking(null);  // close the detail popup
    } catch (err) {
      console.error('Update failed');
    }
  }

  // ─── UI ──────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-400">

      {/* Page heading */}
      <header>
        <h1 className="section-title text-4xl mb-1">Reservation Logs</h1>
        <p className="text-text-muted text-sm font-medium">Full archive of all system-wide bookings</p>
      </header>

      {/* ── Filters bar: search + status dropdown ────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Text search input */}
        <div className="flex-1 card p-3 flex items-center gap-3">
          <svg className="w-5 h-5 ml-3 text-text-muted" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            type="text"
            placeholder="Search by PNR or User Name..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)} // filters table live as user types
            className="flex-1 bg-transparent border-none outline-none text-sm font-semibold text-dark p-2"
          />
        </div>
        {/* Status filter dropdown */}
        <div className="sm:w-48">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="w-full bg-white border border-mid-grey rounded-xl px-4 py-[14px] text-sm font-bold text-dark outline-none focus:border-primary shadow-sm"
          >
            <option value="all">Any Status</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* ── Bookings table ───────────────────────────────────────────────── */}
      <div className="card overflow-hidden border border-mid-grey/40">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-grey/50 border-b border-mid-grey/20">
              <tr className="text-[11px] font-black text-text-muted uppercase tracking-widest">
                <th className="px-6 py-4">PNR #</th>
                <th className="px-6 py-4">Passenger</th>
                <th className="px-6 py-4">Route</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Fare</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-grey">
              {!isLoading && bookings.map((booking) => (
                <tr
                  key={booking._id}
                  onClick={() => setSelectedBooking(booking)}
                  className="hover:bg-light-grey/20 transition-colors group cursor-pointer"
                >
                  <td className="px-6 py-4 text-xs font-black text-primary uppercase tracking-wider">{booking.bookingId}</td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-dark">{booking.passengerDetails?.[0]?.name || 'N/A'}</div>
                    <div className="text-[10px] text-text-muted font-bold uppercase">{booking.userId?.name || 'Guest/Deleted'}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-dark">{booking.from} → {booking.to}</div>
                    <div className="text-[10px] text-text-muted font-medium">{booking.journeyDate}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      booking.bookingStatus === 'confirmed' ? 'bg-green-100 text-green-700' :
                      booking.bookingStatus === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {booking.bookingStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-black text-dark">₹ {booking.totalFare}</td>
                </tr>
              ))}

              {!isLoading && bookings.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-20 text-center text-text-muted text-sm font-medium">No system activity matching your current selection.</td>
                </tr>
              )}
            </tbody>
          </table>
          {isLoading && <div className="p-20 text-center text-text-muted font-bold animate-pulse uppercase tracking-widest tracking-loose">Syncing System Logs...</div>}
        </div>
        
        {/* Pagination UI */}
        {!isLoading && totalPages > 1 && (
          <div className="flex justify-between items-center p-4 border-t border-mid-grey/20 bg-light-grey/10">
            <div className="text-xs font-bold text-text-muted uppercase tracking-wider">
              Page {page} of {totalPages}
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 border border-mid-grey rounded-lg text-sm font-bold disabled:opacity-50 hover:bg-light-grey transition-colors text-dark"
              >
                Previous
              </button>
              <button 
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 border border-mid-grey rounded-lg text-sm font-bold disabled:opacity-50 hover:bg-light-grey transition-colors text-dark"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Booking detail popup — visible when selectedBooking is set */}
      <BookingDetailModel
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        onStatusChange={handleStatusChange} // passed down so admin can change status inside the popup
      />
    </div>
  );
}
