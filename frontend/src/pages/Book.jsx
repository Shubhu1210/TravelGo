// Book.jsx — passenger details form before confirming a booking
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import DashboardLayout from '../components/DashboardLayout';

export default function Book() {
  const navigate = useNavigate();
  const bookingData = JSON.parse(sessionStorage.getItem('travelgo_booking') || '{}');

  // One passenger entry per seat the user selected on the previous page
  const [passengerList, setPassengerList] = useState(
    bookingData.selectedSeats
      ? bookingData.selectedSeats.map(() => ({ name: '', age: '', gender: '' }))
      : []
  );

  // Update one field (name, age, or gender) for a specific passenger entry
  function handlePassengerChange(index, field, value) {
    const updatedList = [...passengerList];
    updatedList[index][field] = value;
    setPassengerList(updatedList);
  }

  // Send the booking to the backend and redirect to the confirmation page
  async function handleConfirmBooking() {
    try {
      const payload = {
        busId: bookingData.busId,
        journeyDate: bookingData.journeyDate,
        selectedSeats: bookingData.selectedSeats,
        passengerDetails: passengerList,
      };
      const response = await API.post('/bookings', payload);
      sessionStorage.removeItem('travelgo_booking');

      // If this was the first step of a round trip, redirect to book the return leg
      if (bookingData.returnDate) {
        alert('Outbound trip booked successfully! Now select your return bus.');
        // We need the bus data to know the 'to' and 'from' to swap them.
        // We can fetch it quickly or just trust the backend. Since we don't have
        // the from/to stored in bookingData, let's fetch it via API or just get it from the booked bus.
        const bookedBus = response.data.booking.bus;
        navigate(`/buses?from=${bookedBus.to}&to=${bookedBus.from}&departureDate=${bookingData.returnDate}`);
      } else {
        // Standard one-way booking or final leg of a round trip
        navigate(`/booking-confirmation/${response.data.booking.bookingId}`);
      }
    } catch (error) {
      alert('Booking failed. Please try again.');
    }
  }

  if (!bookingData.selectedSeats) {
    return (
      <DashboardLayout>
        <div className="card p-12 text-center">
          <div className="text-5xl mb-4">🎫</div>
          <h2 className="text-2xl font-bold text-dark mb-2">No seats selected</h2>
          <p className="text-text-muted mb-6">Please go back and select your seats first.</p>
          <button onClick={() => navigate(-1)} className="btn-primary">Go Back</button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-dark tracking-tight">Passenger Details</h1>
        <p className="text-text-muted mt-1 text-sm">Fill in the details for each seat you've selected.</p>
      </div>

      <div className="flex flex-col gap-6">
        {bookingData.selectedSeats.map((seatNumber, index) => (
          <div key={seatNumber} className="bg-white rounded-2xl shadow-card border border-mid-grey p-6">
            <h3 className="text-base font-bold text-dark mb-5 flex items-center gap-2">
              <span className="bg-primary/10 text-primary font-mono px-2 py-0.5 rounded text-sm">Seat {seatNumber}</span>
              Passenger {index + 1}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-dark mb-1.5">Full Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={passengerList[index].name}
                  onChange={(event) => handlePassengerChange(index, 'name', event.target.value)}
                  required
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-dark mb-1.5">Age</label>
                <input
                  type="number"
                  placeholder="25"
                  value={passengerList[index].age}
                  onChange={(event) => handlePassengerChange(index, 'age', event.target.value)}
                  required
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-dark mb-1.5">Gender</label>
                <select
                  value={passengerList[index].gender}
                  onChange={(event) => handlePassengerChange(index, 'gender', event.target.value)}
                  required
                  className="input-field cursor-pointer"
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Journey summary and confirm button */}
      <div className="mt-8 bg-white rounded-2xl shadow-card border border-mid-grey p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-sm text-text-muted space-y-1">
          <p><span className="font-semibold text-dark">Seats:</span> {bookingData.selectedSeats.join(', ')}</p>
          <p><span className="font-semibold text-dark">Passengers:</span> {bookingData.selectedSeats.length}</p>
          <p><span className="font-semibold text-dark">Journey Date:</span> {bookingData.journeyDate}</p>
        </div>
        <button onClick={handleConfirmBooking} className="btn-primary text-base py-3 px-8 shrink-0">
          Confirm Booking →
        </button>
      </div>
    </DashboardLayout>
  );
}