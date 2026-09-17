import React, { useState } from 'react';
import { AssetStatus } from '../../types';
import { ComboBox } from '../common/ComboBox';
import { DialogPortal } from '../common/Modal';
import { RefreshCw, X, AlertCircle } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface AssetBulkStatusModalProps {
  isOpen?: boolean;
  selectedAssetIds: string[];
  onClose: () => void;
  onSuccess: () => void;
}

export const AssetBulkStatusModal: React.FC<AssetBulkStatusModalProps> = ({
  isOpen = true,
  selectedAssetIds,
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const [targetStatus, setTargetStatus] = useState<AssetStatus>('available');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const statusOptions = [
    { value: 'available', label: t('assets.available') },
    { value: 'in_stock', label: t('assets.inStock') },
    { value: 'deployed', label: t('assets.deployed') },
    { value: 'on_maintenance', label: t('assets.onMaintenance') },
    { value: 'in_repair', label: t('assets.inRepair') },
    { value: 'broken', label: t('assets.broken') },
    { value: 'reserved', label: t('assets.reserved') },
    { value: 'disposed', label: t('assets.disposed') },
    { value: 'decommissioned', label: t('assets.decommissioned') },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedAssetIds.length === 0) return;

    setIsSubmitting(true);
    setError(null);
    try {
      const response = await fetch('/api/v1/assets/bulk/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          asset_ids: selectedAssetIds,
          status: targetStatus,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update asset statuses');
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DialogPortal isOpen={isOpen} onClose={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface border border-border rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-white text-base">{t('assets.batchChangeStatus')}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="text-xs text-slate-300">
            {t('assets.selectedCount')}: <span className="font-mono font-bold text-emerald-400">{selectedAssetIds.length}</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">{t('common.status')}</label>
            <ComboBox
              options={statusOptions}
              value={targetStatus}
              onChange={(val) => setTargetStatus(val as AssetStatus)}
              placeholder={t('common.selectOption')}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-surface-elevated hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition shadow-lg shadow-emerald-900/20"
            >
              {isSubmitting ? t('common.loading') : t('common.update')}
            </button>
          </div>
        </form>
      </div>
    </DialogPortal>
  );
};
