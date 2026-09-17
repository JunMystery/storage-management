import React from 'react';
import { X, Truck, CheckCircle2, Loader2, Package } from 'lucide-react';
import { Order } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { DialogPortal } from '../common/Modal';

interface ConfirmDeliveryModalProps {
  isOpen: boolean;
  order: Order | null;
  onClose: () => void;
  onConfirm: (orderId: string) => Promise<void>;
  isSubmitting?: boolean;
}

export const ConfirmDeliveryModal: React.FC<ConfirmDeliveryModalProps> = ({
  isOpen,
  order,
  onClose,
  onConfirm,
  isSubmitting = false,
}) => {
  const { t, formatCurrency } = useI18n();

  if (!isOpen || !order) return null;

  const items = order.items || [];
  const totalUnits = items.reduce((acc, it) => acc + (it.quantity_requested || 0), 0);
  const totalValuation = items.reduce(
    (acc, it) => acc + (it.subtotal || (it.quantity_requested || 0) * (it.unit_price || 0)),
    0
  );

  return (
    <DialogPortal isOpen={isOpen} onClose={onClose}>
      <div
        className="bg-surface border border-border rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-surface-elevated/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">{t('procurement.confirmDeliveryTitle')}</h2>
              <div className="text-[11px] font-mono text-sky-400">{order.order_number}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 rounded-lg text-slate-400 hover:text-foreground hover:bg-surface-elevated transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-300 leading-relaxed">
            {t('procurement.confirmDeliveryPrompt', { count: String(items.length), units: String(totalUnits) })}
          </p>

          <div className="p-3 bg-surface-elevated/60 border border-border/70 rounded-xl space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">{t('procurement.vendor')}:</span>
              <span className="font-semibold text-foreground truncate max-w-[200px]">{order.reference_ticket || order.notes || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{t('procurement.itemsCount')}:</span>
              <span className="font-mono font-bold text-foreground">{items.length} {t('procurement.skusUnit')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{t('procurement.totalQuantity')}:</span>
              <span className="font-mono font-bold text-sky-400">{totalUnits.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{t('procurement.totalCost')}:</span>
              <span className="font-mono font-bold text-emerald-400">{formatCurrency(totalValuation)}</span>
            </div>
          </div>

          {/* Items summary list */}
          <div className="max-h-36 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
            {items.map((it) => (
              <div key={it.id} className="p-2 rounded-lg bg-surface border border-border/50 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <Package className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate text-foreground font-medium">{it.item_name || it.item_sku}</span>
                </div>
                <span className="font-mono font-bold text-slate-300 ml-2 shrink-0">{it.quantity_requested} pcs</span>
              </div>
            ))}
          </div>

          {/* Footer actions */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-border/50">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-surface-elevated hover:bg-surface border border-border text-slate-400 hover:text-foreground transition-colors"
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={() => onConfirm(order.id)}
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-sky-600 hover:bg-sky-500 text-white shadow-lg shadow-sky-900/20 transition-all active:scale-95 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{t('common.loading')}...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t('procurement.confirmDelivery')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </DialogPortal>
  );
};
