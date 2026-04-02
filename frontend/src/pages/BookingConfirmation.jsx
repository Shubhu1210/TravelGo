/* BookingConfirmation.jsx — Professional Ticket view and print page */
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import API from '../api/axios';

export default function BookingConfirmation() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadBooking() {
    try {
      const res = await API.get(`/bookings/${id}`);
      setBooking(res.data);
    } catch (err) {
      setBooking(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadBooking(); }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-light-grey pt-24 pb-12 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-mid-grey rounded-full mb-4"></div>
          <div className="h-4 bg-mid-grey rounded w-48"></div>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-light-grey pt-24 pb-12 flex items-center justify-center">
        <div className="card text-center p-12 max-w-md w-full mx-4">
          <div className="text-5xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-dark mb-2">Booking Not Found</h2>
          <p className="text-text-muted mb-6">We couldn't find the booking details. It may have been cancelled or the ID is incorrect.</p>
          <Link to="/my-bookings" className="btn-primary w-full block">View My Bookings</Link>
        </div>
      </div>
    );
  }

  // Generate a fake QR code pattern based on booking ID
  const qrCells = Array.from({ length: 100 }, (_, i) => {
    const isFilled = (id.charCodeAt(i % id.length) * i) % 2 === 0;
    return isFilled ? 'bg-dark' : 'bg-transparent';
  });

  return (
    <div className="min-h-screen bg-light-grey pt-24 pb-20 font-sans">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Helper Actions for Print */}
        <div className="no-print flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
          <Link to="/" className="text-sm font-semibold text-text-muted hover:text-dark flex items-center gap-2">
            ← Back to Home
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <button className="btn-outline flex items-center gap-2 px-4 py-2 text-sm bg-white hover:bg-light-grey">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
              Share Trip
            </button>
            <button className="btn-outline flex items-center gap-2 px-4 py-2 text-sm bg-white hover:bg-light-grey">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              Download PDF
            </button>
            <button 
              onClick={() => window.print()}
              className="btn-primary flex items-center gap-2 px-5 py-2 text-sm shadow-md shadow-primary/20"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
              Print Ticket
            </button>
          </div>
        </div>

        {/* Success Header Message (no-print) */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }}
          className="no-print text-center mb-10"
        >
          <div className="w-16 h-16 bg-green-100/80 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl shadow-inner border border-green-200">✓</div>
          <h1 className="text-3xl font-extrabold text-dark mb-2 tracking-tight">Booking Confirmed!</h1>
          <p className="text-text-muted font-medium">An email confirmation has been sent to your registered address.</p>
        </motion.div>

        {/* ── TICKET CARD ────────────────────────────────────────────── */}
        <motion.div 
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200, damping: 20 }}
          className="bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row relative outline outline-1 outline-mid-grey/30"
          style={{ filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.08))" }}
        >
          {/* Top/Left Section: Trip Info */}
          <div className="flex-1 p-6 sm:p-10 relative bg-white z-20">
            {/* Header: Logo & Status */}
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-mid-grey">
              <div className="flex items-center gap-2 font-extrabold text-xl text-dark">
                <span className="text-xl">🚌</span>
                <span className="tracking-tight">Travel<span className="text-primary">Go</span></span>
              </div>
              <div className="bg-green-100 text-green-700 px-3 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-widest border border-green-200">
                {booking.bookingStatus}
              </div>
            </div>

            {/* Route & Schedule */}
            <div className="flex items-center justify-between mb-8">
              <div className="w-2/5">
                <p className="text-[10px] text-text-muted font-bold tracking-widest uppercase mb-1">Departure</p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-dark tracking-tight">{booking.from}</h3>
                <div className="flex flex-col mt-1.5 leading-tight">
                  <span className="text-sm font-bold text-primary">{booking.busId?.departureTime || '10:00 PM'}</span>
                  <span className="text-[11px] font-semibold text-text-muted">{new Date(booking.journeyDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year:'numeric' })}</span>
                  <span className="text-[11px] font-extrabold text-dark mt-2 truncate bg-light-grey/80 px-2 py-0.5 rounded border border-mid-grey/30" title={booking.boardingPoint}>
                    {booking.boardingPoint}
                  </span>
                </div>
              </div>
              <div className="flex-1 flex flex-col items-center px-4 relative">
                <div className="w-full h-px bg-transparent border-t-2 border-dashed border-mid-grey absolute top-1/2 -translate-y-1/2"></div>
                <div className="w-2.5 h-2.5 rounded-full border-2 border-primary bg-white absolute left-0 top-1/2 -translate-y-1/2 z-10"></div>
                <div className="bg-white px-3 relative z-10 text-xl grayscale opacity-60">🚍</div>
                <div className="w-2.5 h-2.5 rounded-full bg-primary absolute right-0 top-1/2 -translate-y-1/2 z-10"></div>
              </div>
              <div className="w-2/5 text-right">
                <p className="text-[10px] text-text-muted font-bold tracking-widest uppercase mb-1">Arrival</p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-dark tracking-tight">{booking.to}</h3>
                <div className="flex flex-col mt-1.5 leading-tight items-end">
                  <span className="text-sm font-bold text-primary">{booking.busId?.arrivalTime || '06:30 AM'}</span>
                  <span className="text-[11px] font-semibold text-text-muted">Next Day</span>
                  <span className="text-[11px] font-extrabold text-dark mt-2 truncate bg-light-grey/80 px-2 py-0.5 rounded border border-mid-grey/30" title={booking.droppingPoint}>
                    {booking.droppingPoint}
                  </span>
                </div>
              </div>
            </div>

            {/* Passenger & Seat Details */}
            <div className="bg-light-grey/50 rounded-xl p-5 mb-8 border border-mid-grey/40">
              <h4 className="text-[10px] font-extrabold text-text-muted uppercase tracking-widest mb-4 border-b border-mid-grey/50 pb-2">Passenger Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {booking.passengerDetails?.map((p, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-extrabold text-sm shrink-0 border border-primary/20">{p.name?.[0] || 'P'}</div>
                    <div className="flex flex-col justify-center h-9">
                      <p className="font-extrabold text-dark text-sm leading-tight">{p.name}</p>
                      <p className="text-[11px] font-semibold text-text-muted mt-0.5">{p.age} yrs • {p.gender}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Info Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 items-end">
              <div>
                <p className="text-[10px] text-text-muted font-bold uppercase tracking-wider mb-1">Seat(s)</p>
                <p className="font-extrabold text-lg text-dark">{booking.selectedSeats?.join(', ')}</p>
              </div>
              <div>
                <p className="text-[10px] text-text-muted font-bold uppercase tracking-wider mb-1">Bus Provider</p>
                <p className="font-extrabold text-sm text-dark mt-1 truncate">{booking.busId?.operatorName || 'Premium Travels'}</p>
              </div>
              <div className="col-span-2 pt-5 sm:pt-0 sm:border-t-0 border-t border-dashed border-mid-grey flex justify-between items-end">
                <div>
                  <p className="text-[11px] text-text-muted font-bold uppercase tracking-wider mb-1">Total Amount</p>
                  <p className="font-extrabold text-2xl text-primary leading-none tracking-tight">₹ {booking.totalFare || (booking.selectedSeats?.length * 800) || 1200}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-text-muted font-bold uppercase tracking-wider mb-1">Payment</p>
                  <p className="font-extrabold text-sm text-green-600 mt-1 flex items-center gap-1 justify-end"><svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg> Paid</p>
                </div>
              </div>
            </div>
          </div>

          {/* Ticket Tear Effect (Vertical Divider) */}
          <div className="hidden md:flex flex-col items-center justify-between w-8 relative z-30 -ml-4 -mr-4">
            <div className="w-8 h-8 bg-light-grey rounded-full -mt-4 shadow-inner"></div>
            <div className="h-[95%] border-l-2 border-dashed border-mid-grey mx-auto opacity-60"></div>
            <div className="w-8 h-8 bg-light-grey rounded-full -mb-4 shadow-inner"></div>
          </div>

          {/* Mobile Ticket Tear (Horizontal Divider) */}
          <div className="md:hidden flex items-center justify-between h-8 relative z-30 -mt-4 -mb-4">
            <div className="w-8 h-8 bg-light-grey rounded-full -ml-4 shadow-inner"></div>
            <div className="w-[95%] border-t-2 border-dashed border-mid-grey opacity-60"></div>
            <div className="w-8 h-8 bg-light-grey rounded-full -mr-4 shadow-inner"></div>
          </div>

          {/* Bottom/Right Section: QR & Reference */}
          <div className="md:w-[320px] bg-[#fafafa] p-6 sm:p-10 flex flex-col items-center justify-center relative z-20">
            <div className="text-center mb-8 w-full">
              <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mb-1.5">PNR / Booking ID</p>
              <p className="font-mono font-extrabold text-lg text-dark bg-white px-4 py-2 border border-mid-grey rounded-lg shadow-sm w-full">{booking.bookingId}</p>
            </div>
            
            {/* Real SVG QR Code */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-mid-grey mb-8">
              <svg width="140" height="140" viewBox="0 0 33 33">
                <path fill="#1a1a2e" d="M0,0h7v7H0V0z M1,1v5h5V1H1z M26,0h7v7h-7V0z M27,1v5h5V1H27z M0,26h7v7H0V26z M1,27v5h5V27H1z M2,2h3v3H2V2z M28,2h3v3h-3V2z M2,28h3v3H2V28z M9,0h2v1H9V0z M12,0h1v1h-1V0z M14,0h3v1h-3V0z M23,0h2v1h-2V0z M9,1h1v1H9V1z M11,1h1v1h-1V1z M13,1h1v3h-1V1z M15,1h1v1h-1V1z M18,1h2v1h-2V1z M24,1h1v1h-1V1z M8,2h1v1H8V2z M10,2h1v1h-1V2z M12,2h1v1h-1V2z M15,2h1v1h-1V2z M17,2h1v2h-1V2z M23,2h1v1h-1V2z M8,3h2v1H8V3z M11,3h2v1h-2V3z M14,3h1v1h-1V3z M19,3h1v1h-1V3z M21,3h1v1h-1V3z M24,3h1v1h-1V3z M9,4h1v1H9V4z M11,4h1v1h-1V4z M15,4h2v1h-2V4z M20,4h4v1h-4V4z M8,5h1v1H8V5z M10,5h3v2h-3V5z M14,5h3v1h-3V5z M18,5h1v1h-1V5z M20,5h1v1h-1V5z M22,5h1v1h-1V5z M24,5h1v1h-1V5z M25,5h1v2h-1V5z M8,6h1v1H8V6z M14,6h1v1h-1V6z M16,6h4v1h-4V6z M21,6h1v1h-1V6z M23,6h2v1h-2V6z M0,8h2v1H0V8z M3,8h1v1H3V8z M5,8h4v1H5V8z M11,8h1v1h-1V8z M13,8h1v2h-1V8z M16,8h1v1h-1V8z M19,8h1v1h-1V8z M21,8h2v1h-2V8z M25,8h1v1h-1V8z M27,8h1v1h-1V8z M29,8h1v2h-1V8z M32,8h1v1h-1V8z M0,9h1v1H0V9z M2,9h1v1H2V9z M4,9h1v1H4V9z M6,9h2v1H6V9z M9,9h1v1H9V9z M11,9h1v1h-1V9z M14,9h2v1h-2V9z M17,9h2v1h-2V9z M20,9h1v1h-1V9z M22,9h3v1h-3V9z M26,9h1v1h-1V9z M28,9h1v1h-1V9z M31,9h1v1h-1V9z M1,10h1v1H1V10z M3,10h1v1H3V10z M5,10h1v1H5V10z M7,10h2v1H7V10z M11,10h3v1h-3V10z M15,10h1v1h-1V10z M17,10h2v1h-2V10z M20,10h2v1h-2V10z M23,10h1v2h-1V10z M25,10h2v1h-2V10z M28,10h1v1h-1V10z M31,10h2v1h-2V10z M0,11h1v1H0V11z M2,11h3v1H2V11z M7,11h2v1H7V11z M10,11h1v1h-1V11z M12,11h1v1h-1V11z M15,11h2v1h-2V11z M18,11h1v1h-1V11z M20,11h1v1h-1V11z M22,11h1v1h-1V11z M25,11h1v1h-1V11z M27,11h1v1h-1V11z M29,11h1v1h-1V11z M0,12h2v1H0V12z M4,12h1v1H4V12z M6,12h2v1H6V12z M10,12h5v1h-5V12z M17,12h1v1h-1V12z M19,12h1v1h-1V12z M22,12h2v1h-2V12z M25,12h2v1h-2V12z M28,12h1v1h-1V12z M31,12h1v1h-1V12z M0,13h1v1H0V13z M2,13h1v1H2V13z M4,13h1v1H4V13z M6,13h1v1H6V13z M8,13h1v2H8V13z M10,13h1v1h-1V13z M12,13h1v1h-1V13z M14,13h1v1h-1V13z M16,13h1v1h-1V13z M19,13h1v1h-1V13z M21,13h1v1h-1V13z M24,13h2v1h-2V13z M27,13h1v1h-1V13z M29,13h2v1h-2V13z M32,13h1v1h-1V13z M3,14h2v1H3V14z M6,14h2v1H6V14z M10,14h1v1h-1V14z M12,14h1v1h-1V14z M14,14h1v1h-1V14z M16,14h1v1h-1V14z M18,14h1v1h-1V14z M20,14h2v1h-2V14z M23,14h4v1h-4V14z M28,14h1v2h-1V14z M30,14h1v1h-1V14z M32,14h1v1h-1V14z M0,15h2v1H0V15z M6,15h3v2H6V15z M10,15h1v1h-1V15z M12,15h2v1h-2V15z M16,15h2v1h-2V15z M19,15h1v1h-1V15z M21,15h2v1h-2V15z M25,15h3v1h-3V15z M29,15h1v1h-1V15z M31,15h1v1h-1V15z M0,16h1v1H0V16z M2,16h2v1H2V16z M10,16h2v1h-2V16z M13,16h2v1h-2V16z M16,16h1v1h-1V16z M18,16h2v1h-2V16z M22,16h2v1h-2V16z M25,16h2v1h-2V16z M30,16h2v1h-2V16z M1,17h2v1H1V17z M4,17h1v1H4V17z M6,17h1v1H6V17z M8,17h3v1H8V17z M12,17h4v1h-4V17z M18,17h2v1h-2V17z M21,17h1v1h-1V17z M23,17h1v2h-1V17z M25,17h1v1h-1V17z M27,17h2v1h-2V17z M0,18h1v1H0V18z M2,18h2v1H2V18z M5,18h3v1H5V18z M10,18h1v1h-1V18z M12,18h1v1h-1V18z M14,18h1v1h-1V18z M16,18h3v1h-3V18z M21,18h1v1h-1V18z M24,18h1v1h-1V18z M27,18h2v1h-2V18z M30,18h2v1h-2V18z M0,19h2v1H0V19z M4,19h2v1H4V19z M7,19h1v1H7V19z M9,19h2v1H9V19z M12,19h1v1h-1V19z M14,19h2v1h-2V19z M17,19h2v1h-2V19z M20,19h2v1h-2V19z M23,19h2v1h-2V19z M27,19h1v1h-1V19z M31,19h2v1h-2V19z M0,20h1v1H0V20z M2,20h2v1H2V20z M6,20h1v1H6V20z M8,20h1v2H8V20z M10,20h1v1h-1V20z M12,20h1v1h-1V20z M14,20h1v1h-1V20z M16,20h1v1h-1V20z M18,20h1v1h-1V20z M21,20h2v1h-2V20z M24,20h2v1h-2V20z M27,20h2v1h-2V20z M30,20h1v1h-1V20z M0,21h6v1H0V21z M9,21h1v1H9V21z M12,21h3v1h-3V21z M16,21h3v1h-3V21z M20,21h1v1h-1V21z M22,21h2v1h-2V21z M25,21h1v1h-1V21z M27,21h1v1h-1V21z M29,21h3v1h-3V21z M0,22h1v1H0V22z M2,22h1v1H2V22z M4,22h2v1H4V22z M7,22h1v1H7V22z M10,22h3v1h-3V22z M14,22h2v1h-2V22z M17,22h2v1h-2V22z M21,22h1v1h-1V22z M23,22h1v1h-1V22z M25,22h2v1h-2V22z M28,22h2v1h-2V22z M31,22h1v1h-1V22z M1,23h1v1H1V23z M3,23h1v1H3V23z M5,23h2v1H5V23z M8,23h4v1H8V23z M13,23h2v1h-2V23z M16,23h1v1h-1V23z M18,23h1v1h-1V23z M20,23h2v1h-2V23z M24,23h2v1h-2V23z M27,23h1v1h-1V23z M29,23h4v1h-4V23z M0,24h5v1H0V24z M6,24h1v1H6V24z M8,24h2v1H8V24z M11,24h1v1h-1V24z M13,24h2v1h-2V24z M16,24h1v1h-1V24z M18,24h1v1h-1V24z M20,24h1v1h-1V24z M22,24h6v1h-6V24z M29,24h1v1h-1V24z M31,24h2v1h-2V24z M10,25h2v1h-2V25z M13,25h1v1h-1V25z M15,25h4v1h-4V25z M20,25h2v1h-2V25z M23,25h5v1h-5V25z M29,25h2v1h-2V25z M32,25h1v1h-1V25z M8,26h2v1H8V26z M11,26h1v1h-1V26z M15,26h1v1h-1V26z M17,26h3v1h-3V26z M21,26h1v1h-1V26z M23,26h1v1h-1V26z M25,26h4v1h-4V26z M30,26h1v1h-1V26z M9,27h1v1H9V27z M12,27h1v1h-1V27z M15,27h1v1h-1V27z M17,27h1v1h-1V27z M19,27h1v1h-1V27z M21,27h3v1h-3V27z M26,27h1v1h-1V27z M29,27h1v1h-1V27z M32,27h1v1h-1V27z M8,28h2v1H8V28z M12,28h2v1h-2V28z M15,28h4v1h-4V28z M21,28h2v1h-2V28z M24,28h2v1h-2V28z M27,28h1v1h-1V28z M29,28h3v1h-3V28z M9,29h1v1H9V29z M11,29h1v1h-1V29z M13,29h1v1h-1V29z M16,29h2v1h-2V29z M19,29h2v1h-2V29z M22,29h1v1h-1V29z M24,29h2v1h-2V29z M27,29h1v1h-1V29z M30,29h1v1h-1V29z M8,30h1v1H8V30z M11,30h3v1h-3V30z M16,30h1v1h-1V30z M19,30h1v1h-1V30z M21,30h2v1h-2V30z M24,30h1v1h-1V30z M27,30h2v1h-2V30z M30,30h1v1h-1V30z M9,31h2v1H9V31z M12,31h2v1h-2V31z M16,31h1v1h-1V31z M18,31h1v1h-1V31z M22,31h2v1h-2V31z M25,31h3v1h-3V31z M30,31h1v1h-1V31z M32,31h1v1h-1V31z M8,32h1v1H8V32z M10,32h2v1h-2V32z M13,32h5v1h-5V32z M19,32h2v1h-2V32z M22,32h2v1h-2V32z M25,32h2v1h-2V32z M28,32h2v1h-2V32z M31,32h2v1h-2V32z"></path>
              </svg>
            </div>

            <p className="text-[10px] text-center text-text-muted leading-relaxed font-semibold">
              Scan this code at the boarding point. Please carry a valid ID proof.
            </p>
          </div>

        </motion.div>
        
        {/* Support note */}
        <p className="no-print text-center text-[11px] font-bold text-text-muted mt-8 uppercase tracking-widest">Need help? Contact support at +880 1700 000000 or email support@travelgo.com</p>

      </div>
    </div>
  );
}