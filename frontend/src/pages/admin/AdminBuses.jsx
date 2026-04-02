/**
 * AdminBuses.jsx — Fleet (bus) management page for the admin panel.
 *
 * PURPOSE:
 *   Lets admins view, add, edit, and delete buses in the system.
 *   Supports live search (with 500ms debounce) and server-side pagination.
 *
 * HOW IT WORKS:
 *   1. On mount (and whenever currentPage or searchQuery changes), `fetchBuses()`
 *      is called via a debounced useEffect — this avoids firing an API call
 *      on every single keystroke; it waits 500ms after the user stops typing.
 *   2. All admin API calls include the header `x-admin-key: admin123` for authentication.
 *   3. `fetchBuses()` → GET /admin/buses?page=N&limit=20&search=X
 *      Returns: { buses: [...], totalPages: N }
 *   4. Adding a bus     → opens BusFormModel with no pre-filled data
 *   5. Editing a bus    → opens BusFormModel pre-filled with the bus's existing data
 *   6. Deleting a bus   → opens ConfirmModel; on confirm calls DELETE /admin/buses/:id
 *
 * STATES:
 *   - buses         → array of bus records for the current page
 *   - isLoading     → shows a pulsing loading indicator in the table
 *   - searchQuery   → live search input value
 *   - currentPage   → which page of results we're on
 *   - totalPages    → total number of pages (from backend)
 *   - isFormOpen    → whether the add/edit form modal is visible
 *   - editingBus    → the bus being edited (null = adding a new bus)
 *   - deletingBusId → the ObjectId of the bus pending deletion (null = no dialog)
 */
import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import BusFormModel   from '../../components/admin/BusFormModel';
import ConfirmModel   from '../../components/admin/ConfirmModel';
import Pagination     from '../../components/admin/Pagination';

export default function AdminBuses() {
  // Current page's list of bus records
  const [buses, setBuses]             = useState([]);
  // Shows "Fetching..." placeholder while API call is running
  const [isLoading, setIsLoading]     = useState(true);
  // The text in the search bar
  const [searchQuery, setSearchQuery] = useState('');
  // Pagination tracking
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages]   = useState(1);

  // Controls the add/edit form modal
  const [isFormOpen, setIsFormOpen]   = useState(false);
  // Null = adding new bus; a bus object = editing that bus
  const [editingBus, setEditingBus]   = useState(null);
  // Stores the ID of the bus the admin wants to delete; drives the confirm dialog
  const [deletingBusId, setDeletingBusId] = useState(null);

  // ─── Debounced data fetch ────────────────────────────────────────────────
  /**
   * Runs whenever currentPage or searchQuery changes.
   * The 500ms delay prevents an API call on every keystroke.
   * The cleanup function cancels the timeout if the user keeps typing.
   */
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchBuses(currentPage, searchQuery);
    }, 500);

    return () => clearTimeout(delayDebounceFn); // cleanup on re-render
  }, [currentPage, searchQuery]);

  // ─── API helpers ─────────────────────────────────────────────────────────

  /** Fetches a single page of buses, optionally filtered by search query. */
  async function fetchBuses(page, search) {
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
   * Handles both ADD and EDIT operations from the BusFormModel.
   * If editingBus is set → PUT (update existing record).
   * Otherwise           → POST (create new record).
   */
  async function handleSaveBus(formData) {
    try {
      if (editingBus) {
        // Update existing bus
        await API.put(`/admin/buses/${editingBus._id}`, formData, { headers: { 'x-admin-key': 'admin123' } });
      } else {
        // Create new bus
        await API.post('/admin/buses', formData, { headers: { 'x-admin-key': 'admin123' } });
      }
      setIsFormOpen(false);
      setEditingBus(null);
      fetchBuses(currentPage, searchQuery); // refresh table after save
    } catch (err) {
      console.error('Save failed');
    }
  }

  /** Called when admin confirms the delete dialog — permanently removes the bus. */
  async function handleDeleteConfirm() {
    try {
      await API.delete(`/admin/buses/${deletingBusId}`, { headers: { 'x-admin-key': 'admin123' } });
      setDeletingBusId(null); // close the confirm dialog
      fetchBuses(currentPage, searchQuery); // refresh table
    } catch (err) {
      console.error('Delete failed');
    }
  }

  // ─── UI ──────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-400">

      {/* Page heading + "Add New Bus" button */}
      <header className="flex justify-between items-end">
        <div>
          <h1 className="section-title text-4xl mb-1">Bus Management</h1>
          <p className="text-text-muted text-sm font-medium tracking-tight">Optimized handling of 6000+ system records</p>
        </div>
        <button
          onClick={() => { setEditingBus(null); setIsFormOpen(true); }} // open modal in "add" mode
          className="btn-primary flex items-center gap-2 px-6 py-3 shadow-lg shadow-primary/20"
        >
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add New Bus
        </button>
      </header>

      {/* ── Search bar ───────────────────────────────────────────────────── */}
      <div className="card p-3 flex items-center gap-3">
        <svg className="w-5 h-5 ml-3 text-text-muted" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input
          type="text"
          placeholder="Global search by operator, from, or to city..."
          value={searchQuery}
          onChange={e => {
            setSearchQuery(e.target.value);
            setCurrentPage(1); // reset to page 1 whenever search changes
          }}
          className="flex-1 bg-transparent border-none outline-none text-sm font-semibold text-dark p-2"
        />
      </div>

      {/* ── Buses table ──────────────────────────────────────────────────── */}
      <div className="card overflow-hidden border border-mid-grey/40">
        <div className="overflow-x-auto no-scrollbar min-h-[400px]">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-grey/50 border-b border-mid-grey/20 font-black uppercase text-[10px] text-text-muted tracking-widest">
              <tr>
                <th className="px-6 py-4">Operator</th>
                <th className="px-6 py-4">Route</th>
                <th className="px-6 py-4">Timing</th>
                <th className="px-6 py-4">Fare</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-grey">
              {!isLoading && buses.map((bus) => (
                <tr key={bus._id} className="hover:bg-light-grey/20 transition-colors group">
                  {/* Operator name + bus type (e.g. "Sleeper") */}
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-dark tracking-tight">{bus.operatorName}</div>
                    <div className="text-[10px] text-text-muted font-bold uppercase tracking-tighter">{bus.busType}</div>
                  </td>
                  {/* Route: "Delhi → Jaipur" + internal route code */}
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-dark">{bus.from} → {bus.to}</div>
                    <div className="text-[10px] text-text-muted font-medium uppercase tracking-wide">Route #{bus.routeCode || bus._id.slice(-6).toUpperCase()}</div>
                  </td>
                  {/* Departure time + frequency (Daily if no specific date) */}
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-dark">{bus.departureTime}</div>
                    <div className="text-[10px] text-text-muted font-medium uppercase">{bus.travelDate || 'Daily'}</div>
                  </td>
                  {/* Discounted price (if set) or base fare, with original price struck through */}
                  <td className="px-6 py-4">
                    <div className="text-sm font-black text-primary">₹ {bus.discountedPrice || bus.fare}</div>
                    {bus.originalPrice && <div className="text-[10px] text-text-muted line-through font-bold">₹ {bus.originalPrice}</div>}
                  </td>
                  {/* Edit + Delete action buttons (visible on row hover) */}
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-1 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                      {/* Edit button — opens form pre-filled with this bus's data */}
                      <button onClick={() => { setEditingBus(bus); setIsFormOpen(true); }} className="p-2.5 rounded-xl hover:bg-dark/5 text-text-muted hover:text-dark transition-all">
                        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      {/* Delete button — sets deletingBusId which opens the confirm dialog */}
                      <button onClick={() => setDeletingBusId(bus._id)} className="p-2.5 rounded-xl hover:bg-primary/5 text-text-muted hover:text-primary transition-all">
                        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {/* Empty state when search returns no results */}
              {!isLoading && buses.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-20 text-center text-text-muted text-sm font-bold uppercase tracking-widest leading-loose">No matches found in the global database.</td>
                </tr>
              )}
            </tbody>
          </table>
          {/* Loading indicator replaces the table body while data is fetching */}
          {isLoading && <div className="p-20 text-center text-text-muted font-bold animate-pulse uppercase tracking-widest tracking-loose py-40">Fetching Optimized Results...</div>}
        </div>

        {/* Pagination controls at the bottom of the table */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>

      {/* ── Add/Edit Bus form modal ───────────────────────────────────────── */}
      <BusFormModel
        isOpen={isFormOpen}
        bus={editingBus}       // null = add mode, a bus object = edit mode
        onSave={handleSaveBus}
        onCancel={() => { setIsFormOpen(false); setEditingBus(null); }}
      />

      {/* ── Delete confirmation dialog ────────────────────────────────────── */}
      <ConfirmModel
        isOpen={!!deletingBusId} // show dialog only when deletingBusId is set
        title="Remove Fleet Entry?"
        message="This action will mark the bus as inactive. It will no longer appear in search results for customers."
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingBusId(null)}
      />
    </div>
  );
}
