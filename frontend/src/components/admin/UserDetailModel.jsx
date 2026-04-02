/**
 * UserDetailModel.jsx — Modal popup showing a user's profile and role management.
 *
 * PURPOSE:
 *   Opened from AdminUsers when the admin clicks the view button on a user row.
 *   Displays user info (name, email, join date, booking count) and lets the admin
 *   change the user's role between "Standard Traveler" (user) and "System Administrator" (admin).
 *
 * PROPS:
 *   - user         → the user object to display (null = modal is hidden)
 *   - onClose      → called when admin clicks "Close Profile"
 *   - onRoleChange → called with (userId, newRole) when role dropdown changes
 *                    Signature: (userObjectId: string, newRole: 'user' | 'admin') => void
 *
 * NOTES:
 *   - Changing the role immediately fires the API call via the parent (AdminUsers).
 *   - The pulsing dot next to the role dropdown indicates current admin/user status.
 */
import React from 'react';

export default function UserDetailModel({ user, onClose, onRoleChange }) {
  if (!user) return null;

  return (
    <div className="fixed inset-0 bg-dark/60 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
        <h3 className="text-2xl font-black text-dark tracking-tight mb-4">Account Profile</h3>
        
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl font-black text-primary uppercase">{user.name[0]}</div>
            <div>
              <p className="text-lg font-black text-dark">{user.name}</p>
              <p className="text-xs font-medium text-text-muted">{user.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-light-grey/50 p-4 rounded-xl border border-mid-grey/20">
              <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Total Bookings</p>
              <p className="text-lg font-black text-dark">{user.totalBookings || 0}</p>
            </div>
            <div className="bg-light-grey/50 p-4 rounded-xl border border-mid-grey/20">
              <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Joined Date</p>
              <p className="text-xs font-bold text-dark">{new Date(user.createdAt).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="bg-light-grey p-5 rounded-xl border border-mid-grey/40">
            <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-3">System Permissions (Role)</label>
            <div className="flex items-center gap-3">
              <select 
                value={user.role} 
                onChange={(e) => onRoleChange(user._id, e.target.value)}
                className="flex-1 bg-white border border-mid-grey rounded-lg px-4 py-3 text-sm font-bold text-dark outline-none focus:border-primary transition-all"
              >
                <option value="user">Standard Traveler</option>
                <option value="admin">System Administrator</option>
              </select>
              <div className={`w-3 h-3 rounded-full ${user.role === 'admin' ? 'bg-primary' : 'bg-mid-grey'} animate-pulse`}></div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-8">
          <button onClick={onClose} className="w-full px-4 py-3 text-sm font-bold text-white bg-dark rounded-xl hover:bg-dark/90 transition-all">Close Profile</button>
        </div>
      </div>
    </div>
  );
}
