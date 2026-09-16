import React, { useState } from 'react';
import { Location } from '../../types';
import { request } from '../../lib/api';
import { Modal } from '../common/Modal';
import { Grid, Layers, Sparkles } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface QuickPartitionModalProps {
  location: Location;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const QuickPartitionModal: React.FC<QuickPartitionModalProps> = ({
  location,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const isShelf = location.location_type === 'shelf';
  const [partitionType, setPartitionType] = useState<'tier' | 'grid'>(isShelf ? 'tier' : 'grid');

  const [tiersCount, setTiersCount] = useState(4);
  const [compartmentsPerTier, setCompartmentsPerTier] = useState(3);
  const [tierNamePrefix, setTierNamePrefix] = useState(t('locations.tierPrefix'));
  const [tierCodePrefix, setTierCodePrefix] = useState('T-');

  const [rows, setRows] = useState(2);
  const [cols, setCols] = useState(3);
  const [slotNamePrefix, setSlotNamePrefix] = useState(t('locations.slotPrefix'));
  const [slotCodePrefix, setSlotCodePrefix] = useState('SLOT-');

  const [defaultCapacity, setDefaultCapacity] = useState(20);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalSlots = partitionType === 'tier'
    ? tiersCount * (compartmentsPerTier || 1)
    : rows * cols;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload = partitionType === 'tier'
        ? {
            partition_type: 'tier',
            tiers_count: Number(tiersCount),
            compartments_per_tier: Number(compartmentsPerTier),
            naming_prefix: tierNamePrefix,
            code_prefix: tierCodePrefix,
            default_capacity: Number(defaultCapacity),
          }
        : {
            partition_type: 'grid',
            rows: Number(rows),
            cols: Number(cols),
            naming_prefix: slotNamePrefix,
            code_prefix: slotCodePrefix,
            default_capacity: Number(defaultCapacity),
          };

      await request(`/api/v1/locations/${location.id}/generate-partitions`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to generate partitions');
    } finally {
      setSubmitting(false);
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
        onClick={handleGenerate}
        disabled={submitting}
        className="flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-900/20 transition disabled:opacity-50"
      >
        <Sparkles className="w-4 h-4" />
        {submitting ? t('locations.generatingPartitions') : t('locations.generatePartitions')}
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${t('locations.quickPartitionTitle')}: ${location.name}`}
      icon={<Sparkles className="w-5 h-5 text-emerald-400" />}
      maxWidth="lg"
      footer={footer}
    >
      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl mb-4">
          {error}
        </div>
      )}

      {/* Mode selection tabs */}
      <div className="flex gap-2 p-1 bg-surface-elevated rounded-xl border border-border mb-4">
        <button
          type="button"
          onClick={() => setPartitionType('tier')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition ${
            partitionType === 'tier'
              ? 'bg-emerald-600 text-white shadow'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" /> {t('locations.shelfStructure')}
        </button>
        <button
          type="button"
          onClick={() => setPartitionType('grid')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition ${
            partitionType === 'grid'
              ? 'bg-emerald-600 text-white shadow'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Grid className="w-4 h-4" /> {t('locations.binStructure')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {partitionType === 'tier' ? (
          <>
            <div>
              <label className="block text-slate-300 font-medium mb-1">{t('locations.tiersCount')}</label>
              <input
                type="number"
                min={1}
                max={12}
                value={tiersCount}
                onChange={(e) => setTiersCount(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-foreground focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">{t('locations.compartmentsPerTier')}</label>
              <input
                type="number"
                min={1}
                max={8}
                value={compartmentsPerTier}
                onChange={(e) => setCompartmentsPerTier(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-foreground focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">{t('locations.namingPrefix')}</label>
              <input
                type="text"
                value={tierNamePrefix}
                onChange={(e) => setTierNamePrefix(e.target.value)}
                placeholder={t('locations.tierPrefix')}
                className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-foreground focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">{t('locations.codePrefix')}</label>
              <input
                type="text"
                value={tierCodePrefix}
                onChange={(e) => setTierCodePrefix(e.target.value)}
                placeholder="T-"
                className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-foreground focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="block text-slate-300 font-medium mb-1">{t('locations.rowsCount')}</label>
              <input
                type="number"
                min={1}
                max={6}
                value={rows}
                onChange={(e) => setRows(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-foreground focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">{t('locations.colsCount')}</label>
              <input
                type="number"
                min={1}
                max={6}
                value={cols}
                onChange={(e) => setCols(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-foreground focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">{t('locations.namingPrefix')}</label>
              <input
                type="text"
                value={slotNamePrefix}
                onChange={(e) => setSlotNamePrefix(e.target.value)}
                placeholder={t('locations.slotPrefix')}
                className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-foreground focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">{t('locations.codePrefix')}</label>
              <input
                type="text"
                value={slotCodePrefix}
                onChange={(e) => setSlotCodePrefix(e.target.value)}
                placeholder="SLOT-"
                className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-foreground focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
          </>
        )}
        <div className="md:col-span-2">
          <label className="block text-slate-300 font-medium mb-1">{t('locations.capacity')}</label>
          <input
            type="number"
            min={0}
            value={defaultCapacity}
            onChange={(e) => setDefaultCapacity(Math.max(0, parseInt(e.target.value) || 0))}
            className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-foreground focus:outline-none focus:border-emerald-500 font-mono"
          />
        </div>
      </div>

      {/* Preview Section */}
      <div className="mt-4 p-3 bg-surface-elevated/50 border border-border rounded-xl">
        <div className="text-xs font-semibold text-slate-300 mb-2 flex items-center justify-between">
          <span>{t('locations.previewPartitions', { count: totalSlots })}</span>
          <span className="text-[11px] font-mono text-emerald-400 font-bold">{totalSlots} units</span>
        </div>

        {partitionType === 'tier' ? (
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {Array.from({ length: Math.min(tiersCount, 6) }).map((_, ti) => (
              <div key={ti} className="flex items-center gap-1.5 p-1 bg-surface rounded-lg border border-border">
                <span className="text-[10px] font-mono font-bold text-slate-400 w-12 text-center">
                  {tierCodePrefix}{String(ti + 1).padStart(2, '0')}
                </span>
                <div className="flex-1 grid gap-1" style={{ gridTemplateColumns: `repeat(${Math.min(compartmentsPerTier, 6)}, minmax(0, 1fr))` }}>
                  {Array.from({ length: Math.min(compartmentsPerTier, 6) }).map((_, ci) => (
                    <div key={ci} className="bg-surface-elevated border border-emerald-500/20 rounded py-1 text-center text-[10px] text-emerald-400 font-mono">
                      C{ci + 1}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-1 max-h-40 overflow-y-auto" style={{ gridTemplateColumns: `repeat(${Math.min(cols, 6)}, minmax(0, 1fr))` }}>
            {Array.from({ length: Math.min(rows, 6) }).map((_, ri) =>
              Array.from({ length: Math.min(cols, 6) }).map((_, ci) => (
                <div key={`${ri}-${ci}`} className="bg-surface border border-emerald-500/20 rounded p-1 text-center font-mono text-[10px] text-emerald-400">
                  {slotCodePrefix}{String.fromCharCode(65 + ri)}{ci + 1}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
