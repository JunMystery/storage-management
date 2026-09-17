import React, { useState } from 'react';
import { X, CheckCircle2, ShieldCheck, Loader2 } from 'lucide-react';
import { Order } from '../../../types';
import { StagedCartItem } from './StagingItemDetailModal';
import { useI18n } from '../../../i18n/useI18n';
import { ComboBox } from '../../common/ComboBox';
import { DialogPortal } from '../../common/Modal';

interface StagingConfirmModalProps {
  isOpen: boolean;
  lines: StagedCartItem[];
  orders: Order[];
  selectedOrderId: string;
  onSelectOrderId: (id: string) => void;
  onClose: () => void;
  onConfirm: (notes: string) => void;
  isSubmitting?: boolean;
}

export const StagingConfirmModal: React.FC<StagingConfirmModalProps> = ({
  isOpen,
  lines,
  orders,
  selectedOrderId,
  onSelectOrderId,
  onClose,
  onConfirm,
  isSubmitting = false,
}) => {
  const { t, formatCurrency } = useI18n();
  const [batchNotes, setBatchNotes] = useState('');

  if (!isOpen) return null;

  const totalUnits = lines.reduce((sum, l) => sum + l.quantity, 0);
  const totalValuation = lines.reduce((sum, l) => sum + l.quantity * (l.unitPrice || 0), 0);

  const eligibleOrders = orders.filter((o) => o.status === 'approved' || o.status === 'in_progress');

  return (
    <DialogPortal isOpen={isOpen} onClose={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface border border-border rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-surface-elevated/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-foreground">{t('procurement.confirmStagingTitle')}</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-foreground hover:bg-surface-elevated transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-300">
            {t('procurement.confirmStagingPrompt', {
              count: String(lines.length),
              units: String(totalUnits),
            })}
          </p>

          <div className="p-3 bg-surface-elevated rounded-xl border border-border space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">{t('procurement.stagedItemsCount')}:</span>
              <span className="font-mono font-bold text-foreground">{lines.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{t('procurement.totalUnits')}:</span>
              <span className="font-mono font-bold text-sky-400">{totalUnits}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{t('procurement.stagedValuation')}:</span>
              <span className="font-mono font-bold text-emerald-400">{formatCurrency(totalValuation)}</span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
              {t('procurement.linkedPoOptional')}
            </label>
            <ComboBox
              options={eligibleOrders.map((ord) => ({
                value: ord.id,
                label: ord.order_number,
                sublabel: `${ord.order_type || 'PO'}${ord.notes ? ` - ${ord.notes}` : ''}`,
              }))}
              value={selectedOrderId}
              onChange={onSelectOrderId}
              placeholder={t('procurement.noLinkedPo')}
              allowClear
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
              {t('procurement.instructionsNotes')}
            </label>
            <input
              type="text"
              value={batchNotes}
              onChange={(e) => setBatchNotes(e.target.value)}
              placeholder={t('procurement.receivingNotesPlaceholder')}
              className="w-full px-3 py-2 bg-surface-elevated border border-border rounded-xl text-xs text-foreground placeholder-slate-500 outline-none focus:border-emerald-500"
            />
          </div>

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
              onClick={() => onConfirm(batchNotes)}
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/20 transition-all active:scale-95 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{t('common.loading')}...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t('procurement.saveToStaging')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </DialogPortal>
  );
};
