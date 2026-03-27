/* App.jsx — main app routes and layout with page transitions */
import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Header from './Header';
import Home from './pages/Home';
import SearchResults from './pages/SearchResults';
import SeatSelection from './pages/SeatSelection';
import Book from './pages/Book';
import BookingConfirmation from './pages/BookingConfirmation';
import MyBookings from './pages/MyBookings';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminPanel from './pages/AdminPanel';
import About from './pages/About';
import Contact from './pages/Contact';
import { AuthContext } from './context/AuthContext';

// Wrap pages for smooth cross-fading
function AnimatedPage({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="w-full h-full"
    >
      {children}
    </motion.div>
  );
}

// Protects routes that require authentication
function ProtectedRoute({ children }) {
  const { token, isLoading } = React.useContext(AuthContext);
  const location = useLocation();
  if (isLoading) return null; // wait for token check before rendering or redirecting
  if (!token) return <Navigate to="/login" state={{ from: location }} />;
  return children;
}

// Protects admin routes
function AdminRoute({ children }) {
  const { user, isLoading } = React.useContext(AuthContext);
  if (isLoading) return null;
  if (!user || user.role !== 'admin') return <Navigate to="/" />;
  return children;
}

function App() {
  const location = useLocation();

  return (
    <>
      <Header />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<AnimatedPage><Home /></AnimatedPage>} />
          <Route path="/buses" element={<AnimatedPage><SearchResults /></AnimatedPage>} />
          <Route path="/buses/:id" element={<AnimatedPage><SeatSelection /></AnimatedPage>} />
          <Route path="/book" element={<ProtectedRoute><AnimatedPage><Book /></AnimatedPage></ProtectedRoute>} />
          <Route path="/booking-confirmation/:id" element={<ProtectedRoute><AnimatedPage><BookingConfirmation /></AnimatedPage></ProtectedRoute>} />
          <Route path="/my-bookings" element={<ProtectedRoute><AnimatedPage><MyBookings /></AnimatedPage></ProtectedRoute>} />
          <Route path="/login" element={<AnimatedPage><Login /></AnimatedPage>} />
          <Route path="/register" element={<AnimatedPage><Register /></AnimatedPage>} />
          <Route path="/admin" element={<AdminRoute><AnimatedPage><AdminPanel /></AnimatedPage></AdminRoute>} />
          <Route path="/about" element={<AnimatedPage><About /></AnimatedPage>} />
          <Route path="/contact" element={<AnimatedPage><Contact /></AnimatedPage>} />
        </Routes>
      </AnimatePresence>
    </>
  );
}

export default App;