/**
 * ConfirmModel.jsx — Reusable confirmation dialog for destructive actions.
 *
 * PURPOSE:
 *   Shows a ⚠️ warning popup asking the admin to confirm before performing
 *   a destructive operation (e.g. deleting a bus).
 *
 * PROPS:
 *   - isOpen     → boolean; set to true to show the dialog
 *   - title      → short heading shown in the dialog (e.g. "Remove Fleet Entry?")
 *   - message    → explanatory text below the heading
 *   - onConfirm  → called when the admin clicks "Confirm & Save"
 *   - onCancel   → called when the admin clicks "Cancel Action"
 *
 * USAGE:
 *   <ConfirmModel
 *     isOpen={!!deletingBusId}
 *     title="Remove Fleet Entry?"
 *     message="..."
 *     onConfirm={handleDeleteConfirm}
 *     onCancel={() => setDeletingBusId(null)}
 *   />
 */
import React from 'react';

export default function ConfirmModel({ isOpen, title, message, onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-dark/60 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 text-center animate-in fade-in zoom-in duration-200">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">⚠️</div>
        <h3 className="text-xl font-black text-dark tracking-tight mb-2">{title}</h3>
        <p className="text-sm font-medium text-text-muted leading-relaxed mb-8">{message}</p>
        
        <div className="flex gap-3">
          <button 
            onClick={onCancel} 
            className="flex-1 px-4 py-3 text-sm font-bold text-dark bg-light-grey rounded-xl hover:bg-mid-grey transition-all"
          >
            Cancel Action
          </button>
          <button 
            onClick={onConfirm} 
            className="flex-1 px-4 py-3 text-sm font-bold text-white bg-primary rounded-xl hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all"
          >
            Confirm & Save
          </button>
        </div>
      </div>
    </div>
  );
}
