/**
 * Login.jsx — User login page + inline Forgot Password flow.
 *
 * FORGOT PASSWORD FLOW (3 steps, all on this same page, no email required):
 *   Step 1 "email"    → user enters their registered email address
 *   Step 2 "reset"    → email verified by backend; user sets new + confirm password
 *   Step 3 "success"  → password saved; prompt to sign in
 *
 * The "Forgot your password?" link toggles `forgotMode` to show the flow.
 */
import React, { useState, useContext } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import API from '../api/axios';

export default function Login() {
  const { login } = useContext(AuthContext);

  // ── Login state ──────────────────────────────────────────────────────────
  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');
  const [error, setError]           = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ── Forgot Password state ────────────────────────────────────────────────
  const [forgotMode, setForgotMode]     = useState(false); // toggles the whole panel
  const [fpStep, setFpStep]             = useState('email'); // 'email' | 'reset' | 'success'
  const [fpEmail, setFpEmail]           = useState('');
  const [fpUserId, setFpUserId]         = useState('');    // returned by forgot-password endpoint
  const [fpNewPassword, setFpNewPassword]     = useState('');
  const [fpConfirmPassword, setFpConfirmPassword] = useState('');
  const [fpError, setFpError]           = useState('');
  const [fpLoading, setFpLoading]       = useState(false);

  const navigate  = useNavigate();
  const location  = useLocation();
  const from = location.state?.from?.pathname || '/';

  // ── Login submit ──────────────────────────────────────────────────────────
  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  }

  // ── Forgot Password: Step 1 — verify email ────────────────────────────────
  async function handleForgotEmail(e) {
    e.preventDefault();
    setFpError('');
    setFpLoading(true);
    try {
      const res = await API.post('/auth/forgot-password', { email: fpEmail });
      setFpUserId(res.data.userId);
      setFpStep('reset');
    } catch (err) {
      setFpError(err.response?.data?.message || 'Could not find that email address.');
    } finally {
      setFpLoading(false);
    }
  }

  // ── Forgot Password: Step 2 — set new password ────────────────────────────
  async function handleResetPassword(e) {
    e.preventDefault();
    setFpError('');
    if (fpNewPassword !== fpConfirmPassword) {
      setFpError('Passwords do not match. Please try again.');
      return;
    }
    if (fpNewPassword.length < 6) {
      setFpError('Password must be at least 6 characters long.');
      return;
    }
    setFpLoading(true);
    try {
      await API.post('/auth/reset-password', { userId: fpUserId, newPassword: fpNewPassword });
      setFpStep('success');
    } catch (err) {
      setFpError(err.response?.data?.message || 'Password reset failed. Please try again.');
    } finally {
      setFpLoading(false);
    }
  }

  // ── Helper: reset forgot password panel back to defaults ──────────────────
  function closeForgotMode() {
    setForgotMode(false);
    setFpStep('email');
    setFpEmail('');
    setFpUserId('');
    setFpNewPassword('');
    setFpConfirmPassword('');
    setFpError('');
  }

  // ─── UI ─────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-light-grey flex flex-col justify-center px-4 sm:px-6 lg:px-8 font-sans pb-20 pt-10">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="sm:mx-auto sm:w-full sm:max-w-md w-full"
      >
        <div className="bg-white py-10 px-8 shadow-2xl rounded-2xl sm:px-10 border border-mid-grey">

          <AnimatePresence mode="wait">

            {/* ────────────────────── FORGOT PASSWORD PANEL ─────────────────── */}
            {forgotMode ? (
              <motion.div
                key="forgot"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                {/* Header */}
                <div className="mb-8 text-center">
                  <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-7 h-7 text-primary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-extrabold text-dark tracking-tight">
                    {fpStep === 'email'   && 'Forgot Password'}
                    {fpStep === 'reset'   && 'Set New Password'}
                    {fpStep === 'success' && 'Password Updated!'}
                  </h2>
                  <p className="text-sm text-text-muted mt-2">
                    {fpStep === 'email'   && 'Enter your registered email to continue.'}
                    {fpStep === 'reset'   && `Setting new password for ${fpEmail}`}
                    {fpStep === 'success' && 'Your password has been changed successfully.'}
                  </p>
                </div>

                {/* Step indicator dots */}
                <div className="flex justify-center gap-2 mb-8">
                  {['email', 'reset', 'success'].map((s, i) => (
                    <div key={s} className={`h-1.5 rounded-full transition-all duration-300 ${
                      fpStep === s ? 'w-8 bg-primary' : (
                        ['email','reset','success'].indexOf(fpStep) > i ? 'w-4 bg-primary/40' : 'w-4 bg-mid-grey'
                      )
                    }`} />
                  ))}
                </div>

                {/* Error banner */}
                {fpError && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-5 p-3 bg-red-50 border border-red-200 text-red-600 text-xs font-bold rounded-xl text-center flex items-center justify-center gap-2"
                  >
                    <span>⚠️</span> {fpError}
                  </motion.div>
                )}

                {/* STEP 1: Email input */}
                {fpStep === 'email' && (
                  <form onSubmit={handleForgotEmail} className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-dark mb-1.5">Email address</label>
                      <input
                        type="email"
                        required
                        className="input-field"
                        placeholder="you@example.com"
                        value={fpEmail}
                        onChange={e => setFpEmail(e.target.value)}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={fpLoading}
                      className="w-full btn-primary py-3 text-base font-bold flex items-center justify-center gap-2 disabled:opacity-70"
                    >
                      {fpLoading ? (
                        <><svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> Verifying...</>
                      ) : 'Verify Email →'}
                    </button>
                  </form>
                )}

                {/* STEP 2: New password inputs */}
                {fpStep === 'reset' && (
                  <form onSubmit={handleResetPassword} className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-dark mb-1.5">New Password</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        className="input-field"
                        placeholder="Minimum 6 characters"
                        value={fpNewPassword}
                        onChange={e => setFpNewPassword(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-dark mb-1.5">Confirm New Password</label>
                      <input
                        type="password"
                        required
                        className="input-field"
                        placeholder="Re-enter your new password"
                        value={fpConfirmPassword}
                        onChange={e => setFpConfirmPassword(e.target.value)}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={fpLoading}
                      className="w-full btn-primary py-3 text-base font-bold flex items-center justify-center gap-2 disabled:opacity-70"
                    >
                      {fpLoading ? (
                        <><svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> Saving...</>
                      ) : 'Update Password ✓'}
                    </button>
                  </form>
                )}

                {/* STEP 3: Success message */}
                {fpStep === 'success' && (
                  <div className="text-center space-y-5">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto text-3xl">✓</div>
                    <p className="text-sm text-text-muted font-medium">You can now sign in with your new password.</p>
                    <button
                      onClick={closeForgotMode}
                      className="w-full btn-primary py-3 text-base font-bold"
                    >
                      Back to Sign In
                    </button>
                  </div>
                )}

                {/* Back link (only on steps 1 & 2) */}
                {fpStep !== 'success' && (
                  <button
                    onClick={closeForgotMode}
                    className="mt-6 w-full text-center text-xs font-semibold text-text-muted hover:text-dark transition"
                  >
                    ← Back to Sign In
                  </button>
                )}
              </motion.div>

            ) : (

              /* ────────────────────── LOGIN PANEL ──────────────────────────── */
              <motion.div
                key="login"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.25 }}
              >
                <div className="mb-8 text-center">
                  <h2 className="text-3xl font-extrabold text-dark tracking-tight">Welcome Back</h2>
                  <p className="text-sm text-text-muted mt-2">Enter your credentials to access your account</p>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-primary/10 border border-primary/20 text-primary text-xs font-bold rounded-xl text-center flex items-center justify-center gap-2"
                  >
                    <span className="text-lg">⚠️</span> {error}
                  </motion.div>
                )}

                <form className="space-y-6" onSubmit={handleLogin}>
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

                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <input id="remember-me" name="remember-me" type="checkbox" className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded cursor-pointer" />
                      <label htmlFor="remember-me" className="ml-2 block text-sm text-text-muted cursor-pointer">Remember me</label>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setForgotMode(true); setFpStep('email'); setFpError(''); }}
                      className="text-sm font-semibold text-primary hover:text-red-700 transition"
                    >
                      Forgot your password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full btn-primary py-3 text-base flex items-center justify-center gap-2 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                        </svg>
                        Signing in...
                      </>
                    ) : 'Sign in to TravelGo'}
                  </button>
                </form>

                <div className="mt-8 text-center text-sm text-text-muted flex justify-center gap-1">
                  Don't have an account?
                  <Link to="/register" className="font-bold text-primary hover:text-red-700 transition">Register now</Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </motion.div>
    </div>
  );
}