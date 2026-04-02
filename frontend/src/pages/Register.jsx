/**
 * Register.jsx — New user registration page for TravelGo.
 *
 * PURPOSE:
 *   Lets a visitor create a new TravelGo account by providing
 *   their name, email, and password.
 *
 * HOW IT WORKS:
 *   1. The form collects name, email, and password.
 *   2. On submit, `register()` from AuthContext is called → hits POST /api/auth/register.
 *   3. Registration does NOT auto-login the user.
 *      Instead, after success, the user is redirected to /login
 *      (the `from` state is passed along so after logging in, they land on the right page).
 *   4. If registration fails (e.g. email already exists), an alert is shown.
 *
 * IMPORTS:
 *   - AuthContext  → provides the `register` function
 *   - motion       → adds a card entrance animation (fade + scale)
 */
import React, { useState, useContext } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';

export default function Register() {
  // Pull the `register` function from global auth state
  const { register } = useContext(AuthContext);

  // Controlled input state for the three form fields
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');

  const navigate = useNavigate();
  const location = useLocation();

  // Remember which page brought the user here — passed to login after registration
  const from = location.state?.from?.pathname || '/';

  // ─── Form submission handler ────────────────────────────────────────────────
  async function handleRegister(e) {
    e.preventDefault(); // prevent page refresh

    try {
      await register(name, email, password); // POST /api/auth/register
      alert('Registration successful! Please login.');
      // Send user to login, keeping track of where they originally wanted to go
      navigate('/login', { state: { from } });
    } catch (err) {
      alert('Registration failed. Email might already exist.');
    }
  }

  // ─── UI ─────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-light-grey flex flex-col justify-center px-4 sm:px-6 lg:px-8 font-sans pb-20 pt-10">
      {/* Animate the card in: starts slightly smaller and transparent */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="sm:mx-auto sm:w-full sm:max-w-md w-full"
      >
        <div className="bg-white py-10 px-8 shadow-2xl rounded-2xl sm:px-10 border border-mid-grey">
          {/* Card heading */}
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-extrabold text-dark tracking-tight">Create an Account</h2>
            <p className="text-sm text-text-muted mt-2">Join TravelGo to book tickets instantly</p>
          </div>

          {/* Inline error banner */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 text-xs font-bold rounded-xl text-center flex items-center justify-center gap-2"
            >
              <span>⚠️</span> {error}
            </motion.div>
          )}

          {/* Success banner */}
          {success && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 text-xs font-bold rounded-xl text-center"
            >
              ✓ Account created! Redirecting to login...
            </motion.div>
          )}

          {/* Registration form */}
          <form className="space-y-6" onSubmit={handleRegister}>
            <div>
              <label className="block text-sm font-semibold text-dark mb-1.5">Full Name</label>
              <input
                type="text"
                required
                className="input-field"
                placeholder="John Doe"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-dark mb-1.5">Email address</label>
              <input
                type="email"
                required
                className="input-field"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-dark mb-1.5">Password</label>
              <input
                type="password"
                required
                className="input-field"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full btn-primary py-3 text-base flex items-center justify-center gap-2 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isSubmitting ? (
                <><svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> Creating Account...</>
              ) : 'Create Account'}
            </button>
          </form>

          {/* Link back to the Login page */}
          <div className="mt-8 text-center text-sm text-text-muted flex justify-center gap-1">
            Already have an account?
            <Link to="/login" state={{ from }} className="font-bold text-primary hover:text-red-700 transition">
              Sign in instead
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}