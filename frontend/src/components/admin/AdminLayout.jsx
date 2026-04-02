/**
 * AdminLayout.jsx — Wrapper for all protected admin pages.
 *
 * PURPOSE:
 *   1. Guards every admin page by checking if `isAdmin = 'true'` exists in localStorage.
 *      If not, the user is immediately redirected to /admin/login.
 *   2. Renders the AdminNavbar fixed at the top, then the page content below it.
 *
 * HOW IT WORKS:
 *   - AdminLayout wraps every admin page in App.jsx:
 *       <AdminLayout><AdminDashboard /></AdminLayout>
 *   - The useEffect runs on every route change (location.pathname dependency) to
 *     re-check the auth flag. This prevents access if the flag is cleared mid-session.
 *   - `return null` during the redirect check prevents a flash of content.
 *
 * NOTE:
 *   This uses a simple localStorage flag for the demo. A real production admin system
 *   would verify a proper admin JWT with the server instead.
 */
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import AdminNavbar from './AdminNavbar';

export default function AdminLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAdmin, setIsAdmin] = useState(localStorage.getItem('isAdmin') === 'true');

  // Check for admin flag on every route change
  useEffect(() => {
    const adminFlag = localStorage.getItem('isAdmin') === 'true';
    if (!adminFlag && location.pathname !== '/admin/login') {
      navigate('/admin/login');
    }
    setIsAdmin(adminFlag);
  }, [location.pathname, navigate]);

  if (!isAdmin && location.pathname !== '/admin/login') {
    return null; // prevent flickering before redirect
  }

  return (
    <div className="min-h-screen bg-light-grey font-sans pt-16">
      <AdminNavbar />
      <main className="max-w-7xl mx-auto px-6 py-10">
        {children}
      </main>
    </div>
  );
}
