/**
 * AdminPrices.jsx — Pricing strategy management page for the admin panel.
 *
 * PURPOSE:
 *   Allows admins to update bus fares (original price and discounted / live price)
 *   without editing the full bus record. Supports live search and server-side pagination.
 *
 * HOW IT WORKS:
 *   1. Reuses the same GET /admin/buses endpoint as AdminBuses, but only exposes
 *      the price-related columns.
 *   2. Search and pagination work the same way as AdminBuses (500ms debounce).
 *   3. Clicking "Edit Price" for a row → inline editable inputs appear for
 *      `originalPrice` and `discountedPrice`.
 *   4. Clicking "Update" calls PUT /admin/buses/:id/prices with the new values.
 *   5. Clicking "Cancel" exits the edit without saving.
 *
 * STATES:
 *   - buses            → paginated bus records
 *   - isLoading        → shows loading text in the table
 *   - searchQuery      → live search bar text
 *   - currentPage      → current pagination page
 *   - totalPages       → total number of pages from the backend
 *   - editingId        → ObjectId of the bus currently being edited (null = none)
 *   - priceData        → { originalPrice, discountedPrice } for the row being edited
 */
import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import Pagination from '../../components/admin/Pagination';

export default function AdminPrices() {
  // Paginated bus records (same data as AdminBuses, but we focus on pricing)
  const [buses, setBuses]               = useState([]);
  const [isLoading, setIsLoading]       = useState(true);
  const [searchQuery, setSearchQuery]   = useState('');
  const [currentPage, setCurrentPage]   = useState(1);
  const [totalPages, setTotalPages]     = useState(1);
  // The bus row currently being edited (null = no row is in edit mode)
  const [editingId, setEditingId]       = useState(null);
  // Holds the in-progress price values for the row being edited
  const [priceData, setPriceData]       = useState({ originalPrice: 0, discountedPrice: 0 });

  // ─── Debounced data fetch ────────────────────────────────────────────────
  /**
   * Waits 500ms after the user stops typing before firing the API call.
   * This prevents excessive requests on every keystroke.
   */
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchPrices(currentPage, searchQuery);
    }, 500);

    return () => clearTimeout(delayDebounceFn); // cancel on re-render
  }, [currentPage, searchQuery]);

  // ─── API helpers ─────────────────────────────────────────────────────────

  /** Fetches paginated buses for the pricing table. */
  async function fetchPrices(page, search) {
    setIsLoading(true);
    try {
      const res = await API.get(`/admin/buses?page=${page}&limit=20&search=${search}`, {
        headers: { 'x-admin-key': 'admin123' }
      });
      setBuses(res.data.buses);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error('Fetch failed');
    } finally {
      setIsLoading(false);
    }
  }

  /**
   * Enters edit mode for a specific bus row.
   * Pre-fills the priceData with the bus's current prices so the inputs
   * start with the existing values rather than 0.
   */
  function startEdit(bus) {
    setEditingId(bus._id);
    setPriceData({
      originalPrice:   bus.originalPrice   || bus.fare,  // fallback to base fare
      discountedPrice: bus.discountedPrice || bus.fare,
    });
  }

  /** Saves the edited prices to the backend, then exits edit mode. */
  async function handleUpdate() {
    try {
      await API.put(`/admin/buses/${editingId}/prices`, priceData, {
        headers: { 'x-admin-key': 'admin123' }
      });
      setEditingId(null);                        // exit edit mode
      fetchPrices(currentPage, searchQuery);     // refresh table
    } catch (err) {
      console.error('Update failed');
    }
  }

  // ─── UI ──────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-400">
      {/* Page heading */}
      <header>
        <h1 className="section-title text-4xl mb-1">Pricing Strategy</h1>
        <p className="text-text-muted text-sm font-medium tracking-tight">Real-time optimization of fleet fares and discounts</p>
      </header>

      {/* ── Search bar ───────────────────────────────────────────────────── */}
      <div className="card p-3 flex items-center gap-3">
        <svg className="w-5 h-5 ml-3 text-text-muted" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input
          type="text"
          placeholder="Quick search by operator or city..."
          value={searchQuery}
          onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }} // reset to page 1 on new search
          className="flex-1 bg-transparent border-none outline-none text-sm font-semibold p-2"
        />
      </div>

      {/* ── Pricing table ────────────────────────────────────────────────── */}
      <div className="card overflow-hidden border border-mid-grey/40">
        <div className="overflow-x-auto no-scrollbar min-h-[400px]">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-grey/50 border-b border-mid-grey/20 text-[10px] text-text-muted font-black tracking-widest uppercase">
              <tr>
                <th className="px-6 py-4">Vehicle Details</th>
                <th className="px-6 py-4">Route Info</th>
                {/* "Standard Price" = original / market rate (shown struck through on the bus card) */}
                <th className="px-6 py-4">Standard Price</th>
                {/* "Action Price (Live)" = discounted / selling price shown to customers */}
                <th className="px-6 py-4">Action Price (Live)</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-grey">
              {!isLoading && buses.map((bus) => (
                <tr key={bus._id} className="hover:bg-light-grey/20 transition-colors">
                  {/* Bus operator + type */}
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-dark">{bus.operatorName}</div>
                    <div className="text-[10px] text-text-muted font-bold uppercase tracking-widest">{bus.busType}</div>
                  </td>
                  {/* Route + departure time */}
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-dark">{bus.from} to {bus.to}</div>
                    <div className="text-[10px] text-text-muted font-medium uppercase">{bus.departureTime} Departure</div>
                  </td>

                  {/* Original / Standard price column */}
                  <td className="px-6 py-4">
                    {editingId === bus._id ? (
                      // Show editable input when this row is in edit mode
                      <input
                        type="number"
                        value={priceData.originalPrice}
                        onChange={e => setPriceData({ ...priceData, originalPrice: e.target.value })}
                        className="w-24 bg-white border border-mid-grey rounded-lg px-2 py-1 text-sm font-bold focus:border-primary outline-none"
                      />
                    ) : (
                      // Show static value otherwise
                      <div className="text-sm font-bold text-dark">₹ {bus.originalPrice || bus.fare}</div>
                    )}
                  </td>

                  {/* Discounted / Live price column */}
                  <td className="px-6 py-4">
                    {editingId === bus._id ? (
                      // Show editable input when this row is in edit mode
                      <input
                        type="number"
                        value={priceData.discountedPrice}
                        onChange={e => setPriceData({ ...priceData, discountedPrice: e.target.value })}
                        className="w-24 bg-white border border-primary rounded-lg px-2 py-1 text-sm font-black text-primary outline-none"
                      />
                    ) : (
                      // Show static value otherwise (primary colour = selling price)
                      <div className="text-sm font-black text-primary">₹ {bus.discountedPrice || bus.fare}</div>
                    )}
                  </td>

                  {/* Action buttons — different UI depending on whether row is being edited */}
                  <td className="px-6 py-4 text-right">
                    {editingId === bus._id ? (
                      // Editing: show Save + Cancel buttons
                      <div className="flex justify-end gap-2">
                        <button onClick={handleUpdate} className="text-xs font-black text-white bg-primary px-4 py-1.5 rounded-lg hover:bg-primary/90">Update</button>
                        <button onClick={() => setEditingId(null)} className="text-xs font-black text-dark bg-light-grey px-4 py-1.5 rounded-lg">Cancel</button>
                      </div>
                    ) : (
                      // Not editing: show "Edit Price" button
                      <button onClick={() => startEdit(bus)} className="text-xs font-black text-primary hover:bg-primary/10 px-4 py-1.5 rounded-lg border border-primary/20 transition-all">Edit Price</button>
                    )}
                  </td>
                </tr>
              ))}

              {/* Empty state */}
              {!isLoading && buses.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-20 text-center text-text-muted text-sm font-bold uppercase tracking-widest leading-loose">No results matching your local filters.</td>
                </tr>
              )}
            </tbody>
          </table>
          {/* Loading placeholder */}
          {isLoading && <div className="p-20 text-center text-text-muted font-bold animate-pulse uppercase tracking-widest tracking-loose py-40">Loading Performance Data...</div>}
        </div>

        {/* Pagination controls */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>
    </div>
  );
}
