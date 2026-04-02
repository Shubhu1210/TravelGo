// Home.jsx — landing page with hero search, popular routes, benefits, and footer
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import SearchCard from '../components/SearchCard';
import PopularRoutes from '../components/PopularRoutes';
import HomeFooter from '../components/HomeFooter';
import { siteStats, siteBenefits, customerReviews } from '../data/indianCities';

const HERO_IMAGE_URL = 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1600&auto=format&fit=crop&q=80';

export default function Home() {
  const today = new Date().toISOString().split('T')[0];

  // Maximum bookable date: 2 calendar months from today
  const maxDate = (() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 2);
    return d.toISOString().split('T')[0];
  })();

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [tripType, setTripType] = useState('oneway');
  const [departureDate, setDepartureDate] = useState(today);
  const [returnDate, setReturnDate] = useState('');
  const navigate = useNavigate();


  function handleSearch(event) {
    event.preventDefault();
    if (!from || !to) { alert('Please select both From and To cities.'); return; }
    if (from === to) { alert('From and To cities cannot be the same.'); return; }
    if (!departureDate || departureDate < today) { alert('Please select today or a future departure date.'); return; }
    if (departureDate > maxDate) {
      alert(`Bookings are only available up to 2 months in advance (latest: ${new Date(maxDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}).`);
      return;
    }
    if (tripType === 'roundtrip' && (!returnDate || returnDate <= departureDate)) {
      alert('Return date must be after the departure date.'); return;
    }
    if (tripType === 'roundtrip' && returnDate > maxDate) {
      alert(`Return date cannot be more than 2 months from today.`);
      return;
    }
    const searchParams = { from, to, departureDate, tripType };
    if (tripType === 'roundtrip') searchParams.returnDate = returnDate;
    navigate(`/buses?${new URLSearchParams(searchParams).toString()}`);
  }

  function handleSwap() {
    setFrom(to);
    setTo(from);
  }

  return (
    <div className="min-h-screen font-sans">

      {/* Hero section with search card */}
      <section
        className="relative flex items-center justify-center min-h-screen pt-20 pb-16 overflow-hidden"
        style={{ background: `linear-gradient(rgba(26,26,46,0.72),rgba(26,26,46,0.50)), url(${HERO_IMAGE_URL}) center/cover no-repeat` }}
      >
        <motion.div
          className="relative z-10 text-center px-4 max-w-5xl w-full mx-auto"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-tight mb-4">
            Find Your Next Place To <span className="text-primary">Visit</span>
          </h1>
          <p className="text-lg text-white/75 mb-10 max-w-xl mx-auto">
            Search, compare, and book bus tickets in seconds — real-time seats, best fares, guaranteed.
          </p>

          <SearchCard
            from={from}
            to={to}
            tripType={tripType}
            departureDate={departureDate}
            returnDate={returnDate}
            today={today}
            onFromChange={setFrom}
            onToChange={setTo}
            onTripTypeChange={setTripType}
            onDepartureDateChange={setDepartureDate}
            onReturnDateChange={setReturnDate}
            onSwap={handleSwap}
            onSubmit={handleSearch}
          />

          {/* Trust Badges */}
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 mt-8">
            <div className="flex items-center gap-2 text-white/90 text-sm font-bold">
              <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-primary text-xs">✔</span>
              5M+ Bookings
            </div>
            <div className="flex items-center gap-2 text-white/90 text-sm font-bold">
              <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-primary text-xs">🎧</span>
              24/7 Support
            </div>
            <div className="flex items-center gap-2 text-white/90 text-sm font-bold">
              <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-primary text-xs">↩</span>
              Free Cancellation
            </div>
          </div>

          {/* Popular Route Chips */}
          <div className="mt-8">
            <div className="text-white/60 text-xs font-black uppercase tracking-widest mb-3">Popular This Week</div>
            <div className="flex flex-wrap justify-center gap-3">
              {[
                { from: 'Mumbai', to: 'Pune' },
                { from: 'Delhi', to: 'Jaipur' },
                { from: 'Bangalore', to: 'Chennai' }
              ].map((route) => (
                <button
                  key={route.from + route.to}
                  onClick={() => navigate(`/buses?from=${route.from}&to=${route.to}&departureDate=${today}&tripType=oneway`)}
                  className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full text-white text-xs font-bold transition-all hover:scale-105"
                >
                  {route.from} → {route.to}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 80L60 70C120 60 240 40 360 36.7C480 33 600 47 720 53.3C840 60 960 60 1080 53.3C1200 47 1320 33 1380 26.7L1440 20V80H0Z" fill="#F8F9FA" />
          </svg>
        </div>
      </section>

      {/* Stats strip */}
      <section className="bg-light-grey py-10">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {siteStats.map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl font-extrabold text-primary">{stat.value}</div>
              <div className="text-sm text-text-muted mt-1 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      <PopularRoutes today={today} />

      {/* Why TravelGo benefits */}
      <section className="py-16 bg-light-grey">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="section-title">Why Choose TravelGo?</h2>
            <p className="text-text-muted mt-2">Everything you need for a seamless bus travel experience</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {siteBenefits.map((benefit) => (
              <div key={benefit.title} className="card p-6 text-center hover:shadow-card-hover transition-shadow duration-200">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4">{benefit.icon}</div>
                <h3 className="font-bold text-dark text-sm mb-2">{benefit.title}</h3>
                <p className="text-text-muted text-xs leading-relaxed">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section className="py-16 bg-dark">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">Ready for Your Next Journey?</h2>
          <p className="text-white/65 mb-8 text-base">Thousands of buses. One simple search. Zero hassle.</p>
          <button onClick={() => navigate('/buses')} className="btn-primary text-base px-8 py-4">Book Now →</button>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="section-title">What Our Travelers Say</h2>
            <p className="text-text-muted mt-2">Trusted by millions of passengers across the country</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {customerReviews.map((review) => (
              <div key={review.name} className="card p-6">
                <div className="flex text-yellow-400 text-sm mb-3">★★★★★</div>
                <p className="text-dark text-sm leading-relaxed mb-5">"{review.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm">
                    {review.name[0]}
                  </div>
                  <div>
                    <div className="font-semibold text-dark text-sm">{review.name}</div>
                    <div className="text-xs text-text-muted">{review.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HomeFooter />
    </div>
  );
}