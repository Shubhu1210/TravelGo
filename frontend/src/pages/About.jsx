import React from 'react';
import { motion } from 'framer-motion';

export default function About() {
  const stats = [
    { label: '5M+', value: 'Bookings' },
    { label: '2.5K+', value: 'Bus Partners' },
    { label: '100+', value: 'Cities Covered' },
    { label: '24/7', value: 'Customer Support' }
  ];

  return (
    <div className="min-h-screen bg-light-grey pt-28 pb-20">
      <div className="max-w-5xl mx-auto px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2rem] shadow-card border border-mid-grey/40 overflow-hidden"
        >
          {/* Hero Section */}
          <div className="bg-dark text-white p-12 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
            <h1 className="text-4xl sm:text-6xl font-black mb-6 tracking-tighter">About <span className="text-primary">TravelGo</span></h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto font-medium">
              We are not just a bus booking platform. We are your partner for effortless journeys, connecting you to your destination with trust and technology.
            </p>
          </div>

          <div className="p-8 sm:p-16">
            <div className="grid md:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-3xl font-black text-dark mb-6 tracking-tight">Our Mission</h2>
                <p className="text-text-muted leading-relaxed mb-6 font-medium">
                  TravelGo was founded with a single goal in mind: to make bus travel as simple and reliable as booking a flight. We've spent years building relationships with the best bus operators across the country.
                </p>
                <p className="text-text-muted leading-relaxed font-medium">
                  Whether you're commuting between Mumbai and Pune or embarking on a long-distance trip from Delhi to Jaipur, our platform ensures you find the best seats at the best prices, every single time.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-6">
                {stats.map((stat, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="p-6 bg-light-grey rounded-2xl border border-mid-grey/40 text-center"
                  >
                    <div className="text-3xl font-black text-primary mb-1">{stat.label}</div>
                    <div className="text-xs font-bold text-text-muted uppercase tracking-wider">{stat.value}</div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="mt-20 border-t border-mid-grey/50 pt-16">
              <h2 className="text-3xl font-black text-dark text-center mb-12 tracking-tight">Why Choose Us?</h2>
              <div className="grid sm:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-primary text-2xl font-black">✓</div>
                  <h3 className="text-lg font-extrabold text-dark mb-3">Best Prices</h3>
                  <p className="text-sm text-text-muted font-medium">We negotiate directly with operators to bring you the lowest fares in the market.</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-primary text-2xl font-black">🛡️</div>
                  <h3 className="text-lg font-extrabold text-dark mb-3">Secure Payments</h3>
                  <p className="text-sm text-text-muted font-medium">Your data and transactions are protected by industry-leading security protocols.</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-primary text-2xl font-black">📅</div>
                  <h3 className="text-lg font-extrabold text-dark mb-3">Easy Cancellation</h3>
                  <p className="text-sm text-text-muted font-medium">Change in plans? Manage your bookings and get refunds with a few simple clicks.</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
