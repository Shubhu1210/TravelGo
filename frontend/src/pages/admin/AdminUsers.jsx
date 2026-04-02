/**
 * AdminUsers.jsx — User directory management page for the admin panel.
 *
 * PURPOSE:
 *   Lets admins view all registered users, search by name or email,
 *   and change a user's role (standard user ↔ admin).
 *
 * HOW IT WORKS:
 *   1. On mount, `fetchUsers()` loads all system users from GET /admin/users.
 *   2. Filtering is done on the frontend — `filteredUsers` recalculates on every
 *      render by matching `searchQuery` against name or email.
 *   3. Clicking the eye icon on a row opens `UserDetailModel` where the admin
 *      can change the user's role via a dropdown.
 *   4. `handleRoleChange()` calls PATCH /admin/users/:id/role, refreshes the list,
 *      then closes the modal.
 *
 * STATES:
 *   - users        → full list of users from the backend
 *   - isLoading    → controls the loading text in the table
 *   - searchQuery  → text in the search bar
 *   - selectedUser → user being viewed in the popup (null = closed)
 */
import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import UserDetailModel from '../../components/admin/UserDetailModel';

export default function AdminUsers() {
  // All registered users returned by the backend
  const [users, setUsers]               = useState([]);
  const [isLoading, setIsLoading]       = useState(true);
  const [searchQuery, setSearchQuery]   = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [page, setPage]                 = useState(1);
  const [totalPages, setTotalPages]     = useState(1);
  const limit = 10;

  // React to search input changes (debounced)
  useEffect(() => {
    const delay = setTimeout(() => {
      setPage(1);
      fetchUsers(1, searchQuery);
    }, 500);
    return () => clearTimeout(delay);
  }, [searchQuery]);

  // React to page changes
  useEffect(() => {
    fetchUsers(page, searchQuery);
  }, [page]);

  // ─── API helpers ─────────────────────────────────────────────────────────

  async function fetchUsers(currentPage = page, currentSearch = searchQuery) {
    setIsLoading(true);
    try {
      const res = await API.get('/admin/users', { 
        headers: { 'x-admin-key': 'admin123' },
        params: { page: currentPage, limit, search: currentSearch }
      });
      setUsers(res.data.users || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error('Fetch failed');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRoleChange(id, newRole) {
    try {
      await API.patch(`/admin/users/${id}/role`, { role: newRole }, { headers: { 'x-admin-key': 'admin123' } });
      fetchUsers();          // refresh table
      setSelectedUser(null); // close popup
    } catch (err) {
      console.error('Update failed');
    }
  }

  async function handleDeleteUser(id) {
    if (!window.confirm("Are you sure you want to permanently delete this user? Their past bookings will be retained as system records.")) return;
    try {
      await API.delete(`/admin/users/${id}`, { headers: { 'x-admin-key': 'admin123' } });
      fetchUsers(); // refresh current page
    } catch (err) {
      console.error('Delete failed');
      alert('Failed to delete user.');
    }
  }

  // ─── UI ──────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-400">

      {/* Page heading */}
      <header>
        <h1 className="section-title text-4xl mb-1">User Directory</h1>
        <p className="text-text-muted text-sm font-medium">Control system access and user permissions</p>
      </header>

      {/* ── Search bar ───────────────────────────────────────────────────── */}
      <div className="card p-3 flex items-center gap-3">
        <svg className="w-5 h-5 ml-3 text-text-muted" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input
          type="text"
          placeholder="Search for a traveler by name or email address..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="flex-1 bg-transparent border-none outline-none text-sm font-semibold text-dark p-2"
        />
      </div>

      {/* ── Users table ──────────────────────────────────────────────────── */}
      <div className="card overflow-hidden border border-mid-grey/40">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-grey/50 border-b border-mid-grey/20">
              <tr className="text-[11px] font-black text-text-muted uppercase tracking-widest">
                <th className="px-6 py-4">User Details</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Joined Date</th>
                <th className="px-6 py-4 text-center">Bookings</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-grey">
              {!isLoading && users.map((user) => (
                <tr key={user._id} className="hover:bg-light-grey/20 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-dark">{user.name}</div>
                    <div className="text-[10px] text-text-muted font-medium">{user.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      user.role === 'admin' ? 'bg-primary/5 text-primary border border-primary/20' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs font-medium text-text-muted">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm font-black text-dark text-center">
                    {user.totalBookings || 0}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={(e) => { e.stopPropagation(); setSelectedUser(user); }}
                      title="Edit/View User"
                      className="p-2.5 rounded-xl hover:bg-dark/5 text-text-muted hover:text-dark transition-all group-hover:scale-105 inline-flex items-center justify-center align-middle"
                    >
                      <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"/><path d="M12 8v4l3 3"/></svg>
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteUser(user._id); }}
                      title="Delete User"
                      className="p-2.5 rounded-xl hover:bg-red-50 text-text-muted hover:text-red-500 transition-all group-hover:scale-105 inline-flex items-center justify-center align-middle ml-2"
                    >
                      <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </td>
                </tr>
              ))}

              {!isLoading && users.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-20 text-center text-text-muted text-sm font-medium">No results found for your query.</td>
                </tr>
              )}
            </tbody>
          </table>
          {isLoading && <div className="p-20 text-center text-text-muted font-bold animate-pulse uppercase tracking-widest">Retrieving traveler list...</div>}
        </div>
        
        {/* Pagination UI */}
        {!isLoading && totalPages > 1 && (
          <div className="flex justify-between items-center p-4 border-t border-mid-grey/20 bg-light-grey/10">
            <div className="text-xs font-bold text-text-muted uppercase tracking-wider">
              Page {page} of {totalPages}
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 border border-mid-grey rounded-lg text-sm font-bold disabled:opacity-50 hover:bg-light-grey transition-colors text-dark"
              >
                Previous
              </button>
              <button 
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 border border-mid-grey rounded-lg text-sm font-bold disabled:opacity-50 hover:bg-light-grey transition-colors text-dark"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User profile popup — visible when selectedUser is set */}
      <UserDetailModel
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
        onRoleChange={handleRoleChange} // allows role update from inside the popup
      />
    </div>
  );
}
