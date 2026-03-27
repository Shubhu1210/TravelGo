import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="min-h-screen bg-light-grey pt-28 pb-20">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid lg:grid-cols-5 gap-12">
          
          {/* Sidebar / Info */}
          <div className="lg:col-span-2">
            <h1 className="text-5xl font-black text-dark mb-8 tracking-tighter leading-none">Get In <span className="text-primary">Touch</span></h1>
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

          {/* Contact Form */}
          <div className="lg:col-span-3">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-[2.5rem] shadow-card border border-mid-grey/40 p-8 sm:p-12"
            >
              {submitted ? (
                <div className="py-20 text-center animate-in fade-in zoom-in duration-500">
                  <div className="text-6xl mb-6">📩</div>
                  <h2 className="text-3xl font-black text-dark mb-4 tracking-tight">Message Sent!</h2>
                  <p className="text-text-muted font-medium mb-8">Thanks for reaching out. We'll get back to you soon.</p>
                  <button onClick={() => setSubmitted(false)} className="btn-primary px-8">Send Another</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-dark uppercase tracking-widest ml-1">Full Name</label>
                      <input type="text" required placeholder="Enter name" className="w-full bg-light-grey border border-mid-grey/50 rounded-2xl px-5 py-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-dark uppercase tracking-widest ml-1">Email Address</label>
                      <input type="email" required placeholder="name@email.com" className="w-full bg-light-grey border border-mid-grey/50 rounded-2xl px-5 py-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-dark uppercase tracking-widest ml-1">Subject</label>
                    <input type="text" required placeholder="How can we help?" className="w-full bg-light-grey border border-mid-grey/50 rounded-2xl px-5 py-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-dark uppercase tracking-widest ml-1">Message</label>
                    <textarea rows="4" required placeholder="Your message here..." className="w-full bg-light-grey border border-mid-grey/50 rounded-2xl px-5 py-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none"></textarea>
                  </div>
                  <button type="submit" className="w-full btn-primary py-4 text-base font-bold shadow-lg shadow-primary/20 tracking-wide mt-4">Send Message</button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
