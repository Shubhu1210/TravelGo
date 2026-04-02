/**
 * AdminEnquiries.jsx — Contact enquiry management page for the admin panel.
 *
 * PURPOSE:
 *   Lets admins view all messages sent via the Contact Us form,
 *   search by name/email/subject, filter by status, and mark messages
 *   as read or resolved (or delete them).
 */
import React, { useState, useEffect } from 'react';
import API from '../../api/axios';

const STATUS_COLORS = {
  unread:   'bg-blue-100 text-blue-700',
  read:     'bg-gray-100 text-gray-600',
  resolved: 'bg-green-100 text-green-700',
};

export default function AdminEnquiries() {
  const [contacts, setContacts]         = useState([]);
  const [isLoading, setIsLoading]       = useState(true);
  const [searchQuery, setSearchQuery]   = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage]                 = useState(1);
  const [totalPages, setTotalPages]     = useState(1);
  const [selected, setSelected]         = useState(null); // detail popup
  const limit = 15;

  // Debounced fetch on search/status/page change
  useEffect(() => {
    const delay = setTimeout(() => {
      setPage(1);
      fetchContacts(1, searchQuery, statusFilter);
    }, 400);
    return () => clearTimeout(delay);
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    fetchContacts(page, searchQuery, statusFilter);
  }, [page]);

  async function fetchContacts(currentPage = page, currentSearch = searchQuery, currentStatus = statusFilter) {
    setIsLoading(true);
    try {
      const res = await API.get('/admin/contacts', {
        headers: { 'x-admin-key': 'admin123' },
        params: { page: currentPage, limit, search: currentSearch, status: currentStatus },
      });
      setContacts(res.data.contacts || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error('Fetch failed');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleStatusChange(id, newStatus) {
    try {
      await API.patch(`/admin/contacts/${id}/status`, { status: newStatus }, { headers: { 'x-admin-key': 'admin123' } });
      fetchContacts();
      if (selected?._id === id) setSelected(prev => ({ ...prev, status: newStatus }));
    } catch (err) { console.error('Update failed'); }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this enquiry permanently?')) return;
    try {
      await API.delete(`/admin/contacts/${id}`, { headers: { 'x-admin-key': 'admin123' } });
      setSelected(null);
      fetchContacts();
    } catch (err) { console.error('Delete failed'); }
  }

  function openDetail(contact) {
    setSelected(contact);
    // Auto-mark as read when opened (if unread)
    if (contact.status === 'unread') {
      handleStatusChange(contact._id, 'read');
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-400">

      <header>
        <h1 className="section-title text-4xl mb-1">Contact Enquiries</h1>
        <p className="text-text-muted text-sm font-medium">Messages sent via the Contact Us page</p>
      </header>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 card p-3 flex items-center gap-3">
          <svg className="w-5 h-5 ml-3 text-text-muted" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            type="text"
            placeholder="Search by name, email or subject..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-sm font-semibold text-dark p-2"
          />
        </div>
        <div className="sm:w-44">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="w-full bg-white border border-mid-grey rounded-xl px-4 py-[14px] text-sm font-bold text-dark outline-none focus:border-primary shadow-sm"
          >
            <option value="all">All Status</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden border border-mid-grey/40">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-grey/50 border-b border-mid-grey/20">
              <tr className="text-[11px] font-black text-text-muted uppercase tracking-widest">
                <th className="px-6 py-4">Sender</th>
                <th className="px-6 py-4">Subject</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-grey">
              {!isLoading && contacts.map(c => (
                <tr
                  key={c._id}
                  onClick={() => openDetail(c)}
                  className={`hover:bg-light-grey/20 transition-colors cursor-pointer ${c.status === 'unread' ? 'bg-blue-50/30' : ''}`}
                >
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-dark flex items-center gap-2">
                      {c.status === 'unread' && <span className="w-2 h-2 bg-blue-500 rounded-full inline-block shrink-0" />}
                      {c.name}
                    </div>
                    <div className="text-[10px] text-text-muted font-medium">{c.email}</div>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-dark max-w-[200px] truncate">{c.subject}</td>
                  <td className="px-6 py-4 text-xs font-medium text-text-muted">
                    {new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${STATUS_COLORS[c.status]}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={e => { e.stopPropagation(); handleDelete(c._id); }}
                      title="Delete enquiry"
                      className="p-2.5 rounded-xl hover:bg-red-50 text-text-muted hover:text-red-500 transition-all inline-flex items-center justify-center"
                    >
                      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                  </td>
                </tr>
              ))}
              {!isLoading && contacts.length === 0 && (
                <tr><td colSpan="5" className="px-6 py-20 text-center text-text-muted text-sm font-medium">No enquiries found.</td></tr>
              )}
            </tbody>
          </table>
          {isLoading && <div className="p-20 text-center text-text-muted font-bold animate-pulse uppercase tracking-widest">Loading enquiries...</div>}
        </div>

        {/* Pagination */}
        {!isLoading && totalPages > 1 && (
          <div className="flex justify-between items-center p-4 border-t border-mid-grey/20 bg-light-grey/10">
            <div className="text-xs font-bold text-text-muted uppercase tracking-wider">Page {page} of {totalPages}</div>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 border border-mid-grey rounded-lg text-sm font-bold disabled:opacity-50 hover:bg-light-grey transition-colors text-dark">Previous</button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-4 py-2 border border-mid-grey rounded-lg text-sm font-bold disabled:opacity-50 hover:bg-light-grey transition-colors text-dark">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* ── Detail popup ── */}
      {selected && (
        <div className="fixed inset-0 bg-dark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-extrabold text-dark">{selected.subject}</h3>
                <p className="text-xs text-text-muted font-bold mt-1 uppercase tracking-wider">{selected.name} · {selected.email}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-text-muted hover:text-dark transition-colors text-xl font-black">×</button>
            </div>

            <div className="bg-light-grey rounded-2xl p-5 text-sm text-dark font-medium leading-relaxed whitespace-pre-wrap mb-6">
              {selected.message}
            </div>

            <div className="text-xs text-text-muted mb-6">
              Received: {new Date(selected.createdAt).toLocaleString('en-IN')}
            </div>

            <div className="flex gap-3 flex-wrap">
              {['unread', 'read', 'resolved'].map(s => (
                <button
                  key={s}
                  onClick={() => handleStatusChange(selected._id, s)}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all border ${
                    selected.status === s
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white border-mid-grey text-text-muted hover:border-primary hover:text-primary'
                  }`}
                >
                  Mark as {s}
                </button>
              ))}
              <button
                onClick={() => handleDelete(selected._id)}
                className="ml-auto px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider border border-red-200 text-red-500 hover:bg-red-50 transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
