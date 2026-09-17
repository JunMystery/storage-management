import React from 'react';
import { Order } from '../../../types';
import { useI18n } from '../../../i18n/useI18n';
import { dialog } from '../../../context/DialogContext';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { LocationBreadcrumbDisplay } from '../../../components/common/LocationBreadcrumbDisplay';
import { ComboBox } from '../../../components/common/ComboBox';
import {
  ShoppingBag,
  CheckCircle,
  PackageCheck,
  Trash2,
  Send,
  Save,
  Truck,
  Ban,
  Loader2,
  Lock,
} from 'lucide-react';

interface PurchaseOrderSidebarProps {
  order: Order;
  totalValuation: number;
  fulfillPct: number;
  totalFulfilled: number;
  totalRequested: number;
  selectedCurrency?: string;
  onCurrencyChange?: (c: string) => void;
  vendorPoNumber?: string;
  onVendorPoNumberChange?: (v: string) => void;
  canSubmitApproval: boolean;
  canDiscard: boolean;
  canApprove: boolean;
  canReceive: boolean;
  onApprove: (id: string) => void;
  onReceive: (order: Order) => void;
  onDiscard?: (id: string) => void;
  onSubmitApproval?: (id: string) => void;
  onSaveDraft?: () => void;
  isSavingDraft?: boolean;
  onConfirmDelivery?: (order: Order) => void;
  onCancelOrder?: (order: Order) => void;
}

export const PurchaseOrderSidebar: React.FC<PurchaseOrderSidebarProps> = ({
  order,
  totalValuation,
  fulfillPct,
  totalFulfilled,
  totalRequested,
  selectedCurrency,
  onCurrencyChange,
  vendorPoNumber,
  onVendorPoNumberChange,
  canSubmitApproval,
  canDiscard,
  canApprove,
  canReceive,
  onApprove,
  onReceive,
  onDiscard,
  onSubmitApproval,
  onSaveDraft,
  isSavingDraft = false,
  onConfirmDelivery,
  onCancelOrder,
}) => {
  const { t, formatCurrency } = useI18n();

  return (
    <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-4">
      <div className="bg-surface border border-border rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-start space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
              {t('procurement.inboundPo')}
            </span>
            <h2 className="text-base font-bold text-foreground font-mono truncate">{order.order_number}</h2>
            <div className="mt-1">
              <StatusBadge status={order.status} size="sm" />
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-border/60 space-y-2.5">
          <div className="flex justify-between items-baseline">
            <span className="text-[10px] uppercase font-semibold text-slate-400">{t('procurement.totalCost')}</span>
            <span className="font-mono font-bold text-lg text-emerald-400">
              {formatCurrency(totalValuation, selectedCurrency || order.currency || 'USD')}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[10px] uppercase font-semibold text-slate-400">{t('procurement.currency')}</span>
            {order.status === 'draft' && onCurrencyChange ? (
              <div className="w-36 shrink-0">
                <ComboBox
                  value={selectedCurrency || order.currency || 'USD'}
                  onChange={(val) => onCurrencyChange(val)}
                  options={[
                    { value: 'USD', label: t('procurement.currencyUsd') },
                    { value: 'VND', label: t('procurement.currencyVnd') },
                  ]}
                  searchable={false}
                  size="sm"
                  className="font-mono font-bold"
                />
              </div>
            ) : (
              <div
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-surface-elevated border border-border/80 text-xs font-mono text-slate-300"
                title={t('procurement.currencyLockedAfterApproval')}
              >
                <Lock className="w-3 h-3 text-amber-400" />
                <span className="font-bold">{order.currency || 'USD'}</span>
              </div>
            )}
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[10px] uppercase font-semibold text-slate-400">{t('procurement.vendorPoNumber')}</span>
            {order.status === 'draft' && onVendorPoNumberChange ? (
              <input
                type="text"
                value={vendorPoNumber ?? order.vendor_po_number ?? ''}
                onChange={(e) => onVendorPoNumberChange(e.target.value)}
                placeholder={t('procurement.vendorPoPlaceholder')}
                className="input-field text-xs py-1 px-2 w-36 font-mono text-right rounded bg-background border border-border focus:border-emerald-500"
              />
            ) : (
              <div
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-surface-elevated border border-border/80 text-xs font-mono text-slate-300"
                title={t('procurement.vendorPoLocked')}
              >
                <Lock className="w-3 h-3 text-amber-400" />
                <span className="font-bold">{order.vendor_po_number || '—'}</span>
              </div>
            )}
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-[10px] uppercase font-semibold text-slate-400">{t('details.fulfillProgress')}</span>
            <span className="font-mono font-bold text-xs text-sky-400">{fulfillPct}% ({totalFulfilled}/{totalRequested})</span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-1">{t('procurement.targetLocation')}</span>
            <LocationBreadcrumbDisplay locationId={order.target_location_id} />
          </div>
        </div>

        <div className="pt-2 border-t border-border/60 space-y-2">
          {order.status === 'draft' && onSaveDraft && (
            <button
              onClick={onSaveDraft}
              disabled={isSavingDraft}
              className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-900/30 transition-all active:scale-98 disabled:opacity-50 cursor-pointer"
            >
              {isSavingDraft ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{t('procurement.saveDraft')}</span>
            </button>
          )}

          {order.status === 'draft' && canSubmitApproval && (
            <button
              onClick={() => onSubmitApproval?.(order.id)}
              className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-amber-900/30 transition-all active:scale-98 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{t('procurement.submitForApproval')}</span>
            </button>
          )}

          {order.status === 'draft' && canDiscard && (
            <button
              onClick={async () => {
                const ok = await dialog.confirm(t('procurement.discardDraftConfirm'), 'danger');
                if (ok) {
                  onDiscard?.(order.id);
                }
              }}
              className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-surface-elevated hover:bg-rose-900/30 border border-border text-rose-400 rounded-xl text-xs font-semibold transition-all active:scale-98 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t('procurement.discardDraft')}</span>
            </button>
          )}

          {order.status === 'pending_approval' && canApprove && (
            <button
              onClick={() => onApprove(order.id)}
              className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-sky-900/30 transition-all active:scale-98 cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{t('procurement.approveOrder')}</span>
            </button>
          )}

          {order.status === 'approved' && onConfirmDelivery && (
            <button
              onClick={() => onConfirmDelivery(order)}
              className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-sky-900/30 transition-all active:scale-98 cursor-pointer"
            >
              <Truck className="w-4 h-4" />
              <span>{t('procurement.confirmDelivery')}</span>
            </button>
          )}

          {canReceive && (
            <button
              onClick={() => onReceive(order)}
              className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-900/30 transition-all active:scale-98 cursor-pointer"
            >
              <PackageCheck className="w-4 h-4" />
              <span>{t('procurement.proceedToIntake')}</span>
            </button>
          )}

          {(order.status === 'approved' || order.status === 'in_progress') && onCancelOrder && (
            <button
              onClick={() => onCancelOrder(order)}
              className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-surface-elevated hover:bg-rose-900/30 border border-border text-rose-400 rounded-xl text-xs font-semibold transition-all active:scale-98 cursor-pointer"
            >
              <Ban className="w-4 h-4" />
              <span>{t('procurement.cancelOrder')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
