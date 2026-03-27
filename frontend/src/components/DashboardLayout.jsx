/* DashboardLayout.jsx — simple centred page wrapper, consistent with app header */
import React from 'react';

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-light-grey pt-24 pb-16 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        {children}
      </div>
    </div>
  );
}
