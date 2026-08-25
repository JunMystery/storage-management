import React, { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { Item, Location } from '../../types';
import { request } from '../../lib/api';

interface AdjustStockModalProps {
  isOpen: boolean;
  item: Item | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdjustStockModal: React.FC<AdjustStockModalProps> = ({
  isOpen,
  item,
  onClose,
  onSuccess,
}) => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [locationId, setLocationId] = useState('');
  const [deltaType, setDeltaType] = useState<'add' | 'deduct'>('add');
  const [qty, setQty] = useState<number>(1);
  const [reason, setReason] = useState('Stock intake / manual balance adjustment');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      request<Location[]>('/api/v1/locations/tree')
        .then((res) => {
          const locs = res || [];
          setLocations(locs);
          if (locs.length > 0 && !locationId) {
            setLocationId(locs[0].id);
          }
        })
        .catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen || !item) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (qty <= 0) {
      setError('Quantity must be greater than 0');
      return;
    }
    const finalDelta = deltaType === 'add' ? qty : -qty;
    setIsSubmitting(true);
    setError(null);
    try {
      await request(`/api/v1/items/${item.id}/adjust`, {
        method: 'POST',
        body: JSON.stringify({
          location_id: locationId || undefined,
          delta_qty: finalDelta,
          reason,
        }),
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to adjust stock balance');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface-elevated/40">
          <div>
            <h3 className="text-base font-bold text-white tracking-wide">⚡ Adjust Stock Quantity</h3>
            <span className="text-xs text-slate-400 font-mono block mt-0.5">{item.sku} - {item.name}</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex space-x-2 p-1 bg-surface-elevated rounded-lg border border-border">
            <button
              type="button"
              onClick={() => setDeltaType('add')}
              className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition-all ${
                deltaType === 'add' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              + Inbound Intake / Add
            </button>
            <button
              type="button"
              onClick={() => setDeltaType('deduct')}
              className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition-all ${
                deltaType === 'deduct' ? 'bg-rose-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              - Consume / Deduct
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Adjustment Quantity *</label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  required
                  className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500 font-mono"
                />
                <span className="absolute right-3 top-2 text-xs text-slate-500">{item.unit_of_measure}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Current On Hand</label>
              <div className="bg-surface-elevated/60 border border-border rounded-lg px-3 py-2 text-sm text-slate-300 font-mono">
                {item.total_on_hand} {item.unit_of_measure}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Target Location</label>
            <select
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
              className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="">Default Location / Unassigned Depot</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name_path || loc.name} ({loc.location_type})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Audit Ledger Note / Reason</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Restock batch from PO #1002"
              className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-surface-elevated transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-5 py-2 rounded-lg text-xs font-semibold text-white transition-colors disabled:opacity-50 ${
                deltaType === 'add' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-rose-600 hover:bg-rose-500'
              }`}
            >
              {isSubmitting ? 'Updating...' : deltaType === 'add' ? 'Add to Stock' : 'Deduct from Stock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
