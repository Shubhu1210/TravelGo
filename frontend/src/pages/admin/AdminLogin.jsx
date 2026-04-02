/**
 * AdminLogin.jsx — Hardcoded admin login screen.
 *
 * PURPOSE:
 *   Provides a simple login gate for the admin panel.
 *   This is separate from the main user auth system (JWT).
 *   It uses a hardcoded credential check (email + password) instead
 *   of calling the backend, which is suitable for a small demo/project.
 *
 * HOW IT WORKS:
 *   1. Admin enters email and password.
 *   2. If they match the hardcoded values (admin@gmail.com / admin123),
 *      the flag `isAdmin = 'true'` is saved in localStorage.
 *   3. The admin is redirected to /admin/dashboard.
 *   4. AdminLayout reads this localStorage flag on every route change
 *      to protect all admin pages.
 *
 * CREDENTIALS (for demo):
 *   Email:    admin@gmail.com
 *   Password: admin123
 *
 * NOTE: In a production app, admin auth should use a proper JWT with
 *       role-based access control — never hardcoded credentials.
 */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminLogin() {
  // Controlled inputs for the two form fields
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');

  // Shows a red error message if the credentials are wrong
  const [errorMsg, setErrorMsg] = useState('');

  const navigate = useNavigate();

  // ─── Form submission handler ────────────────────────────────────────────────
  function handleAdminSubmit(event) {
    event.preventDefault(); // prevent page reload

    // Hardcoded credential check — replace with API call in production
    if (email === 'admin@gmail.com' && password === 'admin123') {
      localStorage.setItem('isAdmin', 'true'); // mark session as admin
      navigate('/admin/dashboard');            // go to the dashboard
    } else {
      setErrorMsg('Invalid admin credentials.'); // show error banner
    }
  }

  // ─── UI ─────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-light-grey flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-sm card p-8 shadow-2xl">
        <h2 className="text-2xl font-black text-dark text-center mb-6 tracking-tight">Admin Portal</h2>

        {/* Error message banner — only shown when errorMsg is set */}
        {errorMsg && (
          <div className="mb-4 p-3 bg-primary/10 border border-primary/20 text-primary text-xs font-bold rounded-lg text-center font-sans tracking-wide">
            {errorMsg}
          </div>
        )}

        {/* Login form */}
        <form onSubmit={handleAdminSubmit} className="space-y-4">

          {/* Admin email input */}
          <div>
            <label className="block text-[11px] font-bold text-text-muted uppercase tracking-wider mb-1.5 ml-1">Admin Email</label>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-light-grey border border-mid-grey rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:border-primary transition-all duration-200"
              required
            />
          </div>

          {/* Admin password input */}
          <div>
            <label className="block text-[11px] font-bold text-text-muted uppercase tracking-wider mb-1.5 ml-1">Password</label>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-light-grey border border-mid-grey rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:border-primary transition-all duration-200"
              required
            />
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className="w-full btn-primary py-3.5 text-sm font-extrabold uppercase tracking-wide mt-4 shadow-lg shadow-primary/20 hover:scale-[0.98] transition-all duration-200"
          >
            Access Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}
