/**
 * Pagination.jsx — Simple pagination controls for admin data tables.
 *
 * PURPOSE:
 *   Renders Previous / page number buttons / Next at the bottom of a table.
 *   Used by AdminBuses and AdminPrices which both use server-side pagination.
 *
 * PROPS:
 *   - currentPage  → the currently active page number (1-indexed)
 *   - totalPages   → total number of pages from the backend
 *   - onPageChange → called with the new page number when a button is clicked
 *
 * PAGE NUMBER WINDOWING:
 *   Instead of showing all page numbers (which could be hundreds), it shows:
 *     - Always: page 1 and the last page
 *     - Always: currentPage ± delta (currently 2) pages
 *     - '...' ellipsis where there are gaps
 *   Example with 20 pages and currentPage=10: 1 ... 8 9 [10] 11 12 ... 20
 *
 * RETURNS null when there is only 1 page (no need to show controls).
 */
import React from 'react';

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  // Generate page numbers to show (e.g., 1, 2, 3... or 1... 10, 11, 12)
  const pages = [];
  const delta = 2; // numbers to show around current page
  
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }

  return (
    <div className="flex items-center justify-between px-6 py-4 bg-white border-t border-mid-grey/20">
      <div className="text-xs font-bold text-text-muted uppercase tracking-wider">
        Showing Page <span className="text-dark">{currentPage}</span> of <span className="text-dark">{totalPages}</span>
      </div>
      
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="p-2 rounded-lg text-text-muted hover:bg-light-grey disabled:opacity-30 disabled:hover:bg-transparent transition-all"
        >
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>
        </button>

        {pages.map((page, index) => (
          <button
            key={index}
            onClick={() => typeof page === 'number' && onPageChange(page)}
            disabled={page === '...'}
            className={`min-w-[36px] h-9 rounded-lg text-xs font-black transition-all ${
              page === currentPage 
                ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                : page === '...' ? 'cursor-default text-text-muted' : 'text-text-muted hover:bg-light-grey hover:text-dark'
            }`}
          >
            {page}
          </button>
        ))}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="p-2 rounded-lg text-text-muted hover:bg-light-grey disabled:opacity-30 disabled:hover:bg-transparent transition-all"
        >
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>
        </button>
      </div>
    </div>
  );
}
