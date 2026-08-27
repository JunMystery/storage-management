import React, { useState, useEffect } from 'react';
import { AlertCircle, ArrowUpDown } from 'lucide-react';
import { Item, Location } from '../../types';
import { request } from '../../lib/api';
import { Modal } from '../common/Modal';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';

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
  const { t } = useI18n();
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

  const locationOptions: ComboBoxOption[] = [
    { value: '', label: 'Default Location / Unassigned Depot' },
    ...locations.map((loc) => ({
      value: loc.id,
      label: `${loc.name_path || loc.name} (${loc.location_type})`,
      sublabel: loc.code ? `Code: ${loc.code}` : undefined,
    })),
  ];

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

  const footerContent = (
    <div className="flex justify-end space-x-3">
      <button
        type="button"
        onClick={onClose}
        className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
      >
        {t('common.cancel')}
      </button>
      <button
        type="button"
        onClick={handleSubmit}
        disabled={isSubmitting}
        className={`px-5 py-2 rounded-xl text-xs font-semibold text-white transition-colors disabled:opacity-50 ${
          deltaType === 'add' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-rose-600 hover:bg-rose-500'
        }`}
      >
        {isSubmitting ? t('common.loading') : deltaType === 'add' ? t('modules.inventory.intakeStock') : t('modules.inventory.issueParts')}
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Adjust Stock Quantity"
      subtitle={`${item.sku} — ${item.name}`}
      icon={<ArrowUpDown className="w-5 h-5 text-emerald-400" />}
      maxWidth="md"
      footer={footerContent}
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex space-x-2 p-1 bg-slate-800 rounded-xl border border-slate-700">
          <button
            type="button"
            onClick={() => setDeltaType('add')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              deltaType === 'add' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            + Inbound Intake / Add
          </button>
          <button
            type="button"
            onClick={() => setDeltaType('deduct')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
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
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
              <span className="absolute right-3 top-2 text-xs text-slate-500">{item.unit_of_measure}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Current On Hand</label>
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 font-mono">
              {item.total_on_hand} {item.unit_of_measure}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Target Location</label>
          <ComboBox
            options={locationOptions}
            value={locationId}
            onChange={setLocationId}
            placeholder="Default Location / Unassigned Depot"
            searchPlaceholder="Search location..."
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Audit Ledger Note / Reason</label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Restock batch from PO #1002"
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
          />
        </div>
      </form>
    </Modal>
  );
};
