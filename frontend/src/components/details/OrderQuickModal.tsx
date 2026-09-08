import { X, ExternalLink, ShoppingBag } from 'lucide-react';
import { useEntityDetail } from './useEntityDetail';
import { StatusBadge } from '../common/StatusBadge';
import { useI18n } from '../../i18n/useI18n';
import { DialogPortal } from '../common/Modal';

export const OrderQuickModal: React.FC = () => {
  const { activeOrder, closeDetails, onNavigateToFullOrder } = useEntityDetail();
  const { t, formatDate } = useI18n();

  if (!activeOrder) return null;

  const handleOpenFull = () => {
    const id = activeOrder.id;
    closeDetails();
    onNavigateToFullOrder?.(id);
  };

  return (
    <DialogPortal isOpen={Boolean(activeOrder)} onClose={closeDetails}>
      <div className="bg-surface border border-border rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col animate-modal-pop">
        <div className="p-4 border-b border-border flex items-center justify-between bg-surface-elevated/40">
          <div className="flex items-center space-x-2">
            <ShoppingBag className="w-4 h-4 text-sky-400" />
            <span className="font-mono font-bold text-white text-sm">{activeOrder.order_number}</span>
          </div>
          <button
            onClick={closeDetails}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <StatusBadge status={activeOrder.order_type} size="sm" />
            <StatusBadge status={activeOrder.status} size="sm" />
          </div>

          <div className="bg-surface-elevated p-3 rounded-lg border border-border space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">{t('procurement.itemsCount')}:</span>
              <span className="font-mono text-white font-semibold">{activeOrder.items?.length || 0} SKU(s)</span>
            </div>
            <div className="flex justify-between border-t border-border/50 pt-2">
              <span className="text-slate-400">{t('transactions.timestamp')}:</span>
              <span className="text-slate-300">{formatDate(activeOrder.created_at)}</span>
            </div>
            {activeOrder.reference_ticket && (
              <div className="flex justify-between border-t border-border/50 pt-2">
                <span className="text-slate-400">{t('common.notes')}:</span>
                <span className="font-mono text-sky-400">{activeOrder.reference_ticket}</span>
              </div>
            )}
          </div>
        </div>

        <div className="p-3 border-t border-border bg-surface-elevated/40 flex items-center justify-between">
          <button
            onClick={closeDetails}
            className="px-3 py-1.5 text-slate-400 hover:text-white text-xs font-semibold"
          >
            {t('details.close')}
          </button>
          {onNavigateToFullOrder && (
            <button
              onClick={handleOpenFull}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
            >
              <span>{t('transactions.viewFullHistory')}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </DialogPortal>
  );
};
