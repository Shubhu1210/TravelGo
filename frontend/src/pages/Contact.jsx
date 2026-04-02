/**
 * Contact.jsx — Contact page with info panel and live message submission form.
 *
 * SUBMISSION FLOW:
 *   1. User fills name, email, subject, message.
 *   2. On submit, POST /api/contact saves the message to MongoDB.
 *   3. Success state shows a confirmation card.
 *   4. Errors show an inline red banner — no alert() popups.
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import API from '../api/axios';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted]   = useState(false);
  const [isLoading, setIsLoading]   = useState(false);
  const [error, setError]           = useState('');

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await API.post('/contact', form);
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-light-grey pt-28 pb-20">
      <div className="max-w-6xl mx-auto px-4">

        {/* Two-column grid: info sidebar (left) + form (right) */}
        <div className="grid lg:grid-cols-5 gap-12">

          {/* ── Left sidebar: contact details ──────────────────────────────── */}
          <div className="lg:col-span-2">
            <h1 className="text-5xl font-black text-dark mb-8 tracking-tighter leading-none">
              Get In <span className="text-primary">Touch</span>
            </h1>
            <p className="text-lg text-text-muted font-medium mb-12 leading-relaxed">
              Have questions about your booking or a route? Fill out the form and our team will get back to you within 24 hours.
            </p>

            <div className="space-y-8">
              <div className="flex gap-5">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-mid-grey flex items-center justify-center text-primary text-xl">📞</div>
                <div>
                  <h4 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">Call Us</h4>
                  <p className="text-dark font-extrabold">+91 1800-TRAVEL-GO</p>
                </div>
              </div>
              <div className="flex gap-5">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-mid-grey flex items-center justify-center text-primary text-xl">📧</div>
                <div>
                  <h4 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">Email Us</h4>
                  <p className="text-dark font-extrabold">support@travelgo.com</p>
                </div>
              </div>
              <div className="flex gap-5">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-mid-grey flex items-center justify-center text-primary text-xl">🏢</div>
                <div>
                  <h4 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">Office</h4>
                  <p className="text-dark font-extrabold truncate">123 Travel Tower, Silicon Road, Bangalore</p>
                </div>
              </div>
            </div>
          </div>

          {/* ── Right side: contact form card ─────────────────────────────── */}
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-[2.5rem] shadow-card border border-mid-grey/40 p-8 sm:p-12"
            >
              <AnimatePresence mode="wait">

                {/* ── Success state ── */}
                {submitted ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="py-20 text-center"
                  >
                    <div className="text-6xl mb-6">📩</div>
                    <h2 className="text-3xl font-black text-dark mb-4 tracking-tight">Message Sent!</h2>
                    <p className="text-text-muted font-medium mb-8">
                      Thanks for reaching out. Our team will get back to you within 24 hours.
                    </p>
                    <button
                      onClick={() => setSubmitted(false)}
                      className="btn-primary px-8"
                    >
                      Send Another
                    </button>
                  </motion.div>

                ) : (

                  /* ── Form state ── */
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="space-y-6"
                  >
                    {/* Error banner */}
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 bg-red-50 border border-red-200 text-red-600 text-xs font-bold rounded-2xl flex items-center gap-2"
                      >
                        <span>⚠️</span> {error}
                      </motion.div>
                    )}

                    {/* Name + Email row */}
                    <div className="grid sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black text-dark uppercase tracking-widest ml-1">Full Name</label>
                        <input
                          type="text"
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          required
                          placeholder="Enter name"
                          className="w-full bg-light-grey border border-mid-grey/50 rounded-2xl px-5 py-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black text-dark uppercase tracking-widest ml-1">Email Address</label>
                        <input
                          type="email"
                          name="email"
                          value={form.email}
                          onChange={handleChange}
                          required
                          placeholder="name@email.com"
                          className="w-full bg-light-grey border border-mid-grey/50 rounded-2xl px-5 py-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                      </div>
                    </div>

                    {/* Subject */}
                    <div className="space-y-2">
                      <label className="text-xs font-black text-dark uppercase tracking-widest ml-1">Subject</label>
                      <input
                        type="text"
                        name="subject"
                        value={form.subject}
                        onChange={handleChange}
                        required
                        placeholder="How can we help?"
                        className="w-full bg-light-grey border border-mid-grey/50 rounded-2xl px-5 py-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                    </div>

                    {/* Message */}
                    <div className="space-y-2">
                      <label className="text-xs font-black text-dark uppercase tracking-widest ml-1">Message</label>
                      <textarea
                        rows="4"
                        name="message"
                        value={form.message}
                        onChange={handleChange}
                        required
                        placeholder="Your message here..."
                        className="w-full bg-light-grey border border-mid-grey/50 rounded-2xl px-5 py-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                      />
                    </div>

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={isLoading}
                      className={`w-full btn-primary py-4 text-base font-bold shadow-lg shadow-primary/20 tracking-wide mt-4 flex items-center justify-center gap-2 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      {isLoading ? (
                        <><svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> Sending...</>
                      ) : 'Send Message'}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          </div>

        </div>
      </div>
    </div>
  );
}
