/* Header.jsx — RedBus-beater sticky navbar */
import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthContext } from './context/AuthContext';

export default function Header() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => { 
    setMenuOpen(false); 
    setAccountDropdownOpen(false);
  }, [location.pathname]);

  function handleLogout() {
    logout();
    setAccountDropdownOpen(false);
    navigate('/');
  }

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/buses', label: 'Bus Tickets' },
    { to: '/my-bookings', label: 'My Tickets' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white shadow-navbar py-3' : 'bg-white/95 backdrop-blur-md py-4 border-b border-mid-grey/30'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        
        {/* Logo (Left) */}
        <Link to="/" className="flex items-center gap-2 font-extrabold text-2xl text-dark tracking-tight">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-primary">
            <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
            <line x1="4" y1="22" x2="4" y2="15"></line>
          </svg>
          <span>Travel<span className="text-primary">Go</span></span>
        </Link>

        {/* Desktop Nav Links (Center-Right) */}
        <nav className="hidden lg:flex items-center gap-1 mx-8 relative">
          {navLinks.map((link) => {
            // Hide My Tickets if not logged in
            if (link.label === 'My Tickets' && !user) return null;
            
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all duration-200 ${
                  location.pathname === link.to
                    ? 'text-primary bg-primary/10'
                    : 'text-dark hover:text-primary hover:bg-light-grey'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Icons (Search, Cart, Account) */}
        <div className="hidden lg:flex items-center gap-4">
          
          {/* Search Icon */}
          <button onClick={() => navigate('/buses')} aria-label="Search" className="p-2 text-text-muted hover:text-primary transition-colors">
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </button>

          {/* Cart Icon */}
          <button onClick={() => navigate('/my-bookings')} aria-label="Cart" className="p-2 text-text-muted hover:text-primary transition-colors relative">
            <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
          </button>

          {/* My Account Dropdown / Login Button */}
          <div className="relative">
            {user ? (
              <>
                <button 
                  onClick={() => setAccountDropdownOpen(!accountDropdownOpen)}
                  className="flex items-center gap-2 pl-3 pr-2 py-1.5 border border-mid-grey rounded-full hover:border-text-muted transition-colors bg-white text-sm font-bold text-dark"
                >
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-text-muted"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  My Account
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-text-muted"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </button>

                <AnimatePresence>
                  {accountDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-3 w-48 bg-white border border-mid-grey shadow-card rounded-xl overflow-hidden py-1 z-50 flex flex-col"
                    >
                      <div className="px-4 py-3 border-b border-light-grey text-sm">
                        <div className="font-bold text-dark truncate">{user.name}</div>
                        <div className="text-xs text-text-muted truncate">{user.email}</div>
                      </div>
                      <Link to="/my-bookings" className="px-4 py-2 text-sm font-semibold text-dark hover:bg-light-grey hover:text-primary transition-colors text-left">My Tickets</Link>
                      {user.role === 'admin' && (
                        <Link to="/admin" className="px-4 py-2 text-sm font-semibold text-dark hover:bg-light-grey hover:text-primary text-left">Admin Panel</Link>
                      )}
                      <button onClick={handleLogout} className="px-4 py-2 text-sm font-semibold text-primary hover:bg-light-grey text-left">Logout</button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <button onClick={() => navigate('/login')} className="flex items-center gap-2 px-4 py-2 bg-dark text-white rounded-lg text-sm font-bold hover:bg-primary transition-colors shadow-sm">
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path><polyline points="10 17 15 12 10 7"></polyline><line x1="15" y1="12" x2="3" y2="12"></line></svg>
                Login / Sign Up
              </button>
            )}
          </div>
        </div>

        {/* Mobile Hamburger Wrapper (Right) */}
        <div className="lg:hidden flex items-center gap-3">
          <button onClick={() => navigate('/login')} className="p-2 text-dark">
            <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          </button>
          <button
            className="p-2 text-dark"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              {menuOpen
                ? <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>
                : <><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></>
              }
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Drawer (Collapsible) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "anticipate" }}
            className="lg:hidden overflow-hidden bg-white border-t border-mid-grey mt-4"
          >
            <div className="px-4 py-4 flex flex-col gap-2">
              {navLinks.map((link) => {
                if (link.label === 'My Tickets' && !user) return null;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="px-4 py-3 rounded-xl text-sm font-bold text-dark hover:text-primary hover:bg-light-grey transition-colors"
                  >
                    {link.label}
                  </Link>
                );
              })}
              {user && user.role === 'admin' && (
                <Link to="/admin" className="px-4 py-3 rounded-xl text-sm font-bold text-dark hover:text-primary hover:bg-light-grey transition-colors">Admin Panel</Link>
              )}
              <div className="border-t border-mid-grey mt-2 pt-4 px-2">
                {user ? (
                  <button onClick={handleLogout} className="w-full btn-outline text-primary border-primary/20 hover:bg-primary/5">Logout ({user.name})</button>
                ) : (
                  <button onClick={() => navigate('/login')} className="w-full btn-primary">Login / Sign Up</button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}