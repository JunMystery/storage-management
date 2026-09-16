import React, { useState } from 'react';
import { Location } from '../../types';
import { api } from '../../lib/api';
import { Modal } from '../common/Modal';
import { Gauge, Save } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface QuickCapacityModalProps {
  location: Location;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newCap: number) => void;
}

export const QuickCapacityModal: React.FC<QuickCapacityModalProps> = ({
  location,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const [capacity, setCapacity] = useState<number>(location.capacity_total || 0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const capNum = Math.max(0, Number(capacity) || 0);
      await api.updateLocation(location.id, {
        name: location.name,
        location_type: location.location_type,
        capacity_total: capNum,
        metadata_json: location.metadata_json || '',
      });
      onSuccess(capNum);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to update limit cap');
    } finally {
      setSaving(false);
    }
  };

  const footer = (
    <div className="flex justify-end gap-2.5">
      <button
        type="button"
        onClick={onClose}
        className="px-4 py-2 bg-surface-elevated hover:bg-surface text-foreground border border-border rounded-xl text-xs font-semibold transition"
      >
        {t('common.cancel')}
      </button>
      <button
        type="button"
        onClick={handleSubmit}
        disabled={saving}
        className="flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-900/20 transition disabled:opacity-50"
      >
        <Save className="w-4 h-4" />
        {saving ? t('common.saving') : t('common.save')}
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${t('locations.editCap')}: ${location.name}`}
      icon={<Gauge className="w-5 h-5 text-emerald-400" />}
      maxWidth="sm"
      footer={footer}
    >
      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl mb-4">
          {error}
        </div>
      )}

      <div className="space-y-4 text-xs">
        <div>
          <label className="block text-slate-300 font-medium mb-1.5">
            {t('locations.limitCap')} ({location.location_type === 'rack' ? t('locations.uSlots') : t('locations.itemsUnits')})
          </label>
          <input
            type="number"
            min={0}
            max={10000}
            value={capacity}
            onChange={(e) => setCapacity(parseInt(e.target.value) || 0)}
            className="w-full bg-surface-elevated border border-border rounded-xl px-3.5 py-2.5 text-foreground text-sm font-mono focus:outline-none focus:border-emerald-500 transition"
            placeholder={t('locations.unlimitedPlaceholder')}
            autoFocus
          />
          <p className="text-[11px] text-slate-400 mt-1.5">
            {t('locations.unlimitedCap')} • {t('locations.unlimitedCapHelp')}
          </p>
        </div>

        <div className="flex gap-2">
          {[10, 20, 25, 50, 100].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setCapacity(preset)}
              className="flex-1 py-1 rounded bg-surface-elevated hover:bg-slate-700 text-[11px] font-mono font-medium text-slate-300 border border-border transition"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
};
