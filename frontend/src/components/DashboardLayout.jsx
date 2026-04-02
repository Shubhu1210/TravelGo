/**
 * DashboardLayout.jsx — Consistent page wrapper for user-facing content pages.
 *
 * PURPOSE:
 *   Provides a predictable layout for pages like Book.jsx and MyBookings.jsx:
 *     - pt-24: top padding to clear the fixed header navbar (height ~64px + buffer)
 *     - pb-16: bottom padding for visual breathing room
 *     - max-w-4xl mx-auto: centers content in a readable width
 *
 * WHY USE THIS:
 *   Without this wrapper, page content would hide under the fixed header.
 *   Wrapping pages in DashboardLayout avoids repeating these padding/width
 *   classes in every page file.
 *
 * USAGE:
 *   <DashboardLayout>
 *     <h1>Page Content Here</h1>
 *   </DashboardLayout>
 */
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
