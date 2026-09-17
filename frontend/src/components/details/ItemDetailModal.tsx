import React from 'react';
import { X, Layers } from 'lucide-react';
import { useEntityDetail } from './useEntityDetail';
import { useI18n } from '../../i18n/useI18n';
import { DialogPortal } from '../common/Modal';

export const ItemDetailModal: React.FC = () => {
  const { activeItem, closeDetails } = useEntityDetail();
  const { t } = useI18n();

  if (!activeItem) return null;

  const isLowStock = activeItem.total_on_hand <= activeItem.min_stock_alert;

  return (
    <DialogPortal isOpen={!!activeItem} onClose={closeDetails}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface border border-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-modal-pop"
      >
        {/* Header */}
        <div className="p-5 border-b border-border flex items-center justify-between bg-surface-elevated/40">
          <div>
            <div className="flex items-center space-x-2.5">
              <span className="font-mono font-bold text-amber-400 text-lg">{activeItem.sku}</span>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                  isLowStock
                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                    : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                }`}
              >
                {isLowStock ? t('inventory.lowStock') : t('inventory.optimalStock')}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{activeItem.name}</p>
          </div>
          <button
            onClick={closeDetails}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {/* Metric Summary */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-surface-elevated p-3 rounded-xl border border-border text-center">
              <span className="text-slate-400 block mb-1 text-[11px]">{t('inventory.onHand')}</span>
              <span className="font-mono text-white font-bold text-lg">{activeItem.total_on_hand}</span>
              <span className="text-[10px] text-slate-500 block">{activeItem.unit_of_measure || 'pcs'}</span>
            </div>
            <div className="bg-surface-elevated p-3 rounded-xl border border-border text-center">
              <span className="text-slate-400 block mb-1 text-[11px]">{t('inventory.minAlert')}</span>
              <span className="font-mono text-amber-400 font-bold text-lg">{activeItem.min_stock_alert}</span>
              <span className="text-[10px] text-slate-500 block">{activeItem.unit_of_measure || 'pcs'}</span>
            </div>
            <div className="bg-surface-elevated p-3 rounded-xl border border-border text-center">
              <span className="text-slate-400 block mb-1 text-[11px]">{t('inventory.maxLevel')}</span>
              <span className="font-mono text-sky-400 font-bold text-lg">{activeItem.max_stock_level || '∞'}</span>
              <span className="text-[10px] text-slate-500 block">{activeItem.unit_of_measure || 'pcs'}</span>
            </div>
          </div>

          {/* Details Specification Grid */}
          <div className="bg-surface-elevated p-4 rounded-xl border border-border space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">{t('inventory.category')}</span>
              <span className="text-white font-medium capitalize">{activeItem.category || 'General'}</span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <span className="text-slate-400">{t('inventory.unit')}</span>
              <span className="font-mono text-slate-200">{activeItem.unit_of_measure || 'pcs'}</span>
            </div>
          </div>

          {/* Stock by Location Breakdown */}
          <div className="bg-surface-elevated p-4 rounded-xl border border-border">
            <div className="flex items-center gap-2 mb-2 text-slate-300 font-semibold">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>{t('details.stockByLocation')}</span>
            </div>
            <p className="text-slate-400 text-[11px]">
              Available on depot storage shelves and staging bins. Minimum reorder safety threshold is monitored live.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-surface-elevated/40 flex justify-end">
          <button
            onClick={closeDetails}
            className="px-4 py-2 bg-surface-elevated hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-border transition-colors"
          >
            {t('details.close')}
          </button>
        </div>
      </div>
    </DialogPortal>
  );
};
