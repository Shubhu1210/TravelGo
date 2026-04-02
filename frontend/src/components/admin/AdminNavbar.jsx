/**
 * AdminNavbar.jsx — Fixed top navigation bar for the admin panel.
 *
 * PURPOSE:
 *   Provides navigation links to all admin sections and a logout button.
 *   Always displayed at the top of every admin page via AdminLayout.
 *
 * LOGOUT FLOW:
 *   1. Clears the `isAdmin` flag from localStorage.
 *   2. Navigates to /admin/login (so the admin must re-authenticate).
 *   Note: This does NOT clear the main user JWT. The admin could still be
 *   logged in as a normal user in the main app simultaneously.
 *
 * NAV LINKS:
 *   Dashboard → Buses → Bookings → Users → Prices
 */
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function AdminNavbar() {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem('isAdmin');
    navigate('/admin/login');
  }

  const navLinks = [
    { to: '/admin/dashboard',  label: 'Dashboard' },
    { to: '/admin/buses',      label: 'Buses' },
    { to: '/admin/bookings',   label: 'Bookings' },
    { to: '/admin/users',      label: 'Users' },
    { to: '/admin/prices',     label: 'Prices' },
    { to: '/admin/enquiries',  label: 'Enquiries' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-mid-grey z-50 flex items-center justify-between px-6">
      <div className="flex items-center gap-8">
        <Link to="/admin/dashboard" className="text-xl font-extrabold text-dark tracking-tighter">
          Travel<span className="text-primary">Go</span> <span className="text-xs text-text-muted ml-1 uppercase tracking-widest">Admin</span>
        </Link>
        <div className="hidden md:flex gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="px-4 py-2 text-sm font-bold text-dark hover:text-primary rounded-lg transition-all duration-200"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
      <button
        onClick={handleLogout}
        className="px-4 py-2 text-sm font-bold text-primary hover:bg-primary/5 border border-primary/20 rounded-lg transition-all duration-200"
      >
        Logout
      </button>
    </nav>
  );
}
