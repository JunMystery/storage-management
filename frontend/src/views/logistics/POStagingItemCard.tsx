import React from 'react';
import { createPortal } from 'react-dom';
import { ArrowDownToLine } from 'lucide-react';
import { Order } from '../../types';
import { StagedLineItem } from '../../components/logistics/POStagingTable';
import { SYSTEM_STAGING_LOCATION_ID } from '../../components/procurement/staging/stagingDataTransform';
import { useI18n } from '../../i18n/useI18n';

export const buildStagedLines = (order: Order | null): StagedLineItem[] => {
  if (!order || !order.items) return [];

  return order.items.map((it) => {
    const remaining = Math.max(0, it.quantity_requested - it.quantity_fulfilled);
    const isSerialized = Boolean(it.is_serialized);
    const preSerials = (it.serial_numbers || []).slice(it.quantity_fulfilled, it.quantity_requested);
    const serials = isSerialized
      ? preSerials.length === remaining
        ? preSerials
        : Array.from(
            { length: remaining },
            (_, i) => preSerials[i] || `SN-${Date.now().toString().slice(-4)}-${i + 1}`
          )
      : [];
    return {
      orderItemId: it.id,
      itemId: it.item_id,
      sku: it.item_sku || it.item_name || 'SKU',
      name: it.item_name || '',
      isSerialized,
      orderedQty: it.quantity_requested,
      fulfilledQty: it.quantity_fulfilled,
      receivingQty: remaining,
      targetLocationId: SYSTEM_STAGING_LOCATION_ID,
      serials,
      unitPrice: it.unit_price || 0,
    };
  });
};

interface POStagingConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isSubmitting: boolean;
  orderNumber?: string;
  totalUnits: number;
  totalValue: number;
  currency?: string;
}

export const POStagingConfirmModal: React.FC<POStagingConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isSubmitting,
  orderNumber,
  totalUnits,
  totalValue,
  currency = 'USD',
}) => {
  const { t, formatCurrency } = useI18n();

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-surface border border-border rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl space-y-4">
        <h2 className="text-base font-bold text-foreground flex items-center gap-2">
          <ArrowDownToLine className="w-5 h-5 text-emerald-400" />
          <span>{t('procurement.confirmIntakeTitle')}</span>
        </h2>
        <p className="text-xs text-slate-300 leading-relaxed">
          {t('procurement.confirmIntakePrompt')}
        </p>
        <div className="p-3 bg-surface-elevated rounded-xl border border-border/60 text-xs space-y-1">
          <div>
            {t('procurement.orderNumber')}:{' '}
            <span className="font-mono font-bold text-foreground">{orderNumber}</span>
          </div>
          <div>
            {t('procurement.totalUnits')}:{' '}
            <span className="font-mono font-bold text-emerald-400">{totalUnits}</span>
          </div>
          <div>
            {t('procurement.totalCost')}:{' '}
            <span className="font-mono font-bold text-slate-200">
              {formatCurrency(totalValue, currency)}
            </span>
          </div>
        </div>
        <div className="flex justify-end space-x-2 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-surface-elevated hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={onConfirm}
            disabled={isSubmitting}
            className="px-4 py-2 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? t('common.loading') : t('common.confirm')}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
