/**
 * BookingDetailModel.jsx — Modal popup showing full details of a single booking.
 *
 * PURPOSE:
 *   Used in both AdminDashboard (read-only view) and AdminBookings (with status edit).
 *   Displays passenger list, route, bus details, and amount paid.
 *   Optionally allows the admin to change the booking's status.
 *
 * PROPS:
 *   - booking        → the booking object to display (from MongoDB)
 *   - onClose        → function called when the admin clicks "Close Details" or the X button
 *   - onStatusChange → optional; if provided, shows a status change dropdown.
 *                      Signature: (bookingObjectId, newStatusString) => void
 *
 * USAGE:
 *   <BookingDetailModel booking={selectedBooking} onClose={() => setSelectedBooking(null)} />
 *   Add onStatusChange prop to enable the status control panel.
 */
import React from 'react';

/**
 * @param {{ booking: object|null, onClose: Function, onStatusChange?: Function }} props
 */
export default function BookingDetailModel({ booking, onClose, onStatusChange }) {
  // Render nothing if no booking is selected (keeps the modal "closed")
  if (!booking) return null;

  // Handle cases where passengerDetails might be undefined (old records, cancelled bookings)
  const passengerList = booking.passengerDetails || [];

  return (
    <div className="fixed inset-0 bg-dark/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden relative animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-light-grey flex justify-between items-center">
          <div>
            <h3 className="text-lg font-black text-dark tracking-tight">Booking Details</h3>
            <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{booking.bookingId}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-light-grey rounded-full text-text-muted transition-colors">
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-8">
          {/* Main Info Grid */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Customer</label>
              <p className="text-sm font-bold text-dark">{booking.userId?.name || 'Guest'}</p>
              <p className="text-xs font-medium text-text-muted">{booking.userId?.email || 'No Email'}</p>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Route & Date</label>
              <p className="text-sm font-bold text-dark">{booking.from} → {booking.to}</p>
              <p className="text-xs font-medium text-text-muted">{booking.journeyDate}</p>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Bus Details</label>
              <p className="text-sm font-bold text-dark">{booking.busId?.operatorName || 'N/A'}</p>
              <p className="text-xs font-medium text-text-muted">{booking.busId?.busType || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Total Paid</label>
              <p className="text-sm font-black text-primary">₹ {booking.totalFare}</p>
              <p className="text-xs font-medium text-text-muted">{booking.selectedSeats?.length} Seats: {booking.selectedSeats?.join(', ')}</p>
            </div>
          </div>

          {/* Passenger Table */}
          <div>
            <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-3">Passenger Information</label>
            <div className="bg-light-grey rounded-xl overflow-hidden border border-mid-grey/30">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-mid-grey/20 text-[10px] font-black text-text-muted uppercase tracking-widest border-b border-mid-grey/30">
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3 text-center">Age</th>
                    <th className="px-4 py-3 text-right">Gender</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mid-grey/20">
                  {passengerList.map((passenger, index) => (
                    <tr key={index}>
                      <td className="px-4 py-3 text-xs font-bold text-dark">{passenger.name}</td>
                      <td className="px-4 py-3 text-xs font-medium text-text-muted text-center">{passenger.age}</td>
                      <td className="px-4 py-3 text-xs font-medium text-text-muted text-right">{passenger.gender}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Status control panel ───────────────────────────────────────────
               Only shown when the onStatusChange prop is provided (i.e. AdminBookings).
               AdminDashboard shows this modal in read-only mode without this section. */}
          {onStatusChange && (
            <div className="bg-light-grey/50 p-4 rounded-xl border border-dashed border-mid-grey flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Control Status</p>
                <p className="text-xs font-medium text-dark">Manually override booking state</p>
              </div>
              <select 
                value={booking.bookingStatus} 
                onChange={(e) => onStatusChange(booking._id, e.target.value)}
                className="bg-white border border-mid-grey rounded-lg px-3 py-2 text-xs font-bold outline-none focus:border-primary transition-all pointer-events-auto"
              >
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-light-grey/30 border-t border-light-grey text-right">
          <button onClick={onClose} className="px-6 py-2.5 text-sm font-bold bg-dark text-white rounded-xl hover:bg-dark/90 transition-all">Close Details</button>
        </div>
      </div>
    </div>
  );
}
