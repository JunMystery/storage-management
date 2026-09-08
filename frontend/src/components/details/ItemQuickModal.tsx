import React from 'react';
import { X, ExternalLink, Boxes } from 'lucide-react';
import { useEntityDetail } from './useEntityDetail';
import { useI18n } from '../../i18n/useI18n';
import { DialogPortal } from '../common/Modal';

export const ItemQuickModal: React.FC = () => {
  const { activeItem, closeDetails, onNavigateToFullItem } = useEntityDetail();
  const { t } = useI18n();

  if (!activeItem) return null;

  const isLowStock = activeItem.total_on_hand <= activeItem.min_stock_alert;

  const handleOpenFull = () => {
    const id = activeItem.id;
    closeDetails();
    onNavigateToFullItem?.(id);
  };

  return (
    <DialogPortal isOpen={Boolean(activeItem)} onClose={closeDetails}>
      <div className="bg-surface border border-border rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col animate-modal-pop">
        <div className="p-4 border-b border-border flex items-center justify-between bg-surface-elevated/40">
          <div className="flex items-center space-x-2">
            <Boxes className="w-4 h-4 text-emerald-400" />
            <span className="font-mono font-bold text-amber-400 text-sm">{activeItem.sku}</span>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                isLowStock
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              }`}
            >
              {isLowStock ? t('inventory.lowStock') : t('inventory.optimalStock')}
            </span>
          </div>
          <button
            onClick={closeDetails}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3 text-xs">
          <div>
            <h3 className="font-semibold text-white text-sm">{activeItem.name}</h3>
            <p className="text-slate-400 text-[11px] mt-0.5 capitalize">{activeItem.category_path || activeItem.category || 'General'}</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <div className="bg-surface-elevated p-2.5 rounded-lg border border-border text-center">
              <span className="text-[10px] text-slate-400 block uppercase">{t('inventory.onHand')}</span>
              <span className="font-mono text-white font-bold text-base">{activeItem.total_on_hand}</span>
              <span className="text-[10px] text-slate-500 block">{activeItem.unit_of_measure}</span>
            </div>
            <div className="bg-surface-elevated p-2.5 rounded-lg border border-border text-center">
              <span className="text-[10px] text-slate-400 block uppercase">{t('inventory.minAlert')}</span>
              <span className="font-mono text-amber-400 font-bold text-base">{activeItem.min_stock_alert}</span>
              <span className="text-[10px] text-slate-500 block">{activeItem.unit_of_measure}</span>
            </div>
          </div>
        </div>

        <div className="p-3 border-t border-border bg-surface-elevated/40 flex items-center justify-between">
          <button
            onClick={closeDetails}
            className="px-3 py-1.5 text-slate-400 hover:text-white text-xs font-semibold"
          >
            {t('details.close')}
          </button>
          {onNavigateToFullItem && (
            <button
              onClick={handleOpenFull}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
            >
              <span>{t('assets.inspect')}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </DialogPortal>
  );
};
