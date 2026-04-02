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
import Contact from './pages/Contact';
import About from './pages/About';
import { AuthContext } from './context/AuthContext';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminBuses from './pages/admin/AdminBuses';
import AdminBookings from './pages/admin/AdminBookings';
import AdminUsers from './pages/admin/AdminUsers';
import AdminPrices from './pages/admin/AdminPrices';
import AdminEnquiries from './pages/admin/AdminEnquiries';
import AdminLayout from './components/admin/AdminLayout';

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
  const isAdminPath = location.pathname.startsWith('/admin');

  return (
    <>
      {!isAdminPath && <Header />}
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* Admin Routes */}
          <Route path="/admin/login"      element={<AnimatedPage><AdminLogin /></AnimatedPage>} />
          <Route path="/admin/dashboard"  element={<AdminLayout><AnimatedPage><AdminDashboard /></AnimatedPage></AdminLayout>} />
          <Route path="/admin/buses"      element={<AdminLayout><AnimatedPage><AdminBuses /></AnimatedPage></AdminLayout>} />
          <Route path="/admin/bookings"   element={<AdminLayout><AnimatedPage><AdminBookings /></AnimatedPage></AdminLayout>} />
          <Route path="/admin/users"      element={<AdminLayout><AnimatedPage><AdminUsers /></AnimatedPage></AdminLayout>} />
          <Route path="/admin/prices"     element={<AdminLayout><AnimatedPage><AdminPrices /></AnimatedPage></AdminLayout>} />
          <Route path="/admin/enquiries"  element={<AdminLayout><AnimatedPage><AdminEnquiries /></AnimatedPage></AdminLayout>} />

          {/* User Routes */}
          <Route path="/" element={<AnimatedPage><Home /></AnimatedPage>} />
          <Route path="/buses" element={<AnimatedPage><SearchResults /></AnimatedPage>} />
          <Route path="/buses/:id" element={<AnimatedPage><SeatSelection /></AnimatedPage>} />
          <Route path="/book" element={<ProtectedRoute><AnimatedPage><Book /></AnimatedPage></ProtectedRoute>} />
          <Route path="/booking-confirmation/:id" element={<ProtectedRoute><AnimatedPage><BookingConfirmation /></AnimatedPage></ProtectedRoute>} />
          <Route path="/my-bookings" element={<ProtectedRoute><AnimatedPage><MyBookings /></AnimatedPage></ProtectedRoute>} />
          <Route path="/login" element={<AnimatedPage><Login /></AnimatedPage>} />
          <Route path="/register" element={<AnimatedPage><Register /></AnimatedPage>} />
          <Route path="/about" element={<AnimatedPage><About /></AnimatedPage>} />
          <Route path="/contact" element={<AnimatedPage><Contact /></AnimatedPage>} />
        </Routes>
      </AnimatePresence>
    </>
  );
}

export default App;