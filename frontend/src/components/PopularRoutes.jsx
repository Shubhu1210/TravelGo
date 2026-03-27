// PopularRoutes.jsx — shows the featured route cards on the home page
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { popularRoutes } from '../data/indianCities';

const fadeUp = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0 } };
const stagger = { show: { transition: { staggerChildren: 0.1 } } };

export default function PopularRoutes({ today }) {
  const navigate = useNavigate();

  function handleRouteClick(route) {
    navigate(`/buses?from=${route.from}&to=${route.to}&departureDate=${today}`);
  }

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="section-title">Popular Routes</h2>
          <p className="text-text-muted mt-2">Discover our most-booked bus routes with exclusive limited-time discounts</p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
        >
          {popularRoutes.map((route) => (
            <motion.div
              key={route.from + route.to}
              variants={fadeUp}
              whileHover={{ y: -4, boxShadow: '0 8px 30px rgba(0,0,0,0.14)' }}
              className="card p-6 cursor-pointer"
            >
              <div className="text-4xl mb-3">{route.emoji}</div>
              <div className="font-bold text-dark text-base">{route.from} → {route.to}</div>
              <div className="text-xs text-text-muted mt-1 mb-3">{route.duration} journey</div>
              <span className="inline-block bg-primary/10 text-primary text-xs font-semibold px-3 py-1 rounded-pill mb-4">
                {route.discount}
              </span>
              <button onClick={() => handleRouteClick(route)} className="w-full btn-primary text-sm">
                View Buses
              </button>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}
