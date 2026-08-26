import React from 'react';
import { X, AlertCircle } from 'lucide-react';
import { Location } from '../../types';

interface StartAuditModalProps {
  isOpen: boolean;
  locations: Location[];
  targetLocationId: string;
  notes: string;
  isStarting: boolean;
  modalError: string | null;
  onTargetLocationChange: (id: string) => void;
  onNotesChange: (notes: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const StartAuditModal: React.FC<StartAuditModalProps> = ({
  isOpen,
  locations,
  targetLocationId,
  notes,
  isStarting,
  modalError,
  onTargetLocationChange,
  onNotesChange,
  onClose,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface-elevated/40">
          <h3 className="text-base font-bold text-white tracking-wide">📋 Start New Cycle Count</h3>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          {modalError && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{modalError}</span>
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Target Location / Room *</label>
            <select
              value={targetLocationId}
              onChange={(e) => onTargetLocationChange(e.target.value)}
              className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name_path || loc.name} ({loc.location_type})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Audit Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => onNotesChange(e.target.value)}
              placeholder="e.g. Q3 Physical Floor Audit"
              className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="flex justify-end space-x-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-surface-elevated"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isStarting}
              className="px-5 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50"
            >
              {isStarting ? 'Starting...' : 'Start Audit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
