import React from 'react';
import { ViewHeaderBreadcrumbs } from '../../../components/common/ViewHeaderBreadcrumbs';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { Order, OrderItem } from '../../../types';
import {
  Printer,
  Save,
  Send,
  Trash2,
  CheckCircle,
  Truck,
  PackageCheck,
  Ban,
  Loader2,
} from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';
import { dialog } from '../../../context/DialogContext';

export const calculatePOTotals = (items: OrderItem[] = []) => {
  const totalRequested = items.reduce((acc, i) => acc + (i.quantity_requested || 0), 0);
  const totalFulfilled = items.reduce((acc, i) => acc + (i.quantity_fulfilled || 0), 0);
  const fulfillPct = totalRequested > 0 ? Math.round((totalFulfilled / totalRequested) * 100) : 0;
  const totalValuation = items.reduce(
    (acc, i) => acc + (i.subtotal || (i.unit_price || 0) * (i.quantity_requested || 0)),
    0
  );
  return { totalRequested, totalFulfilled, fulfillPct, totalValuation };
};

interface PODetailHeaderProps {
  order: Order;
  onBack: () => void;
  onSaveDraft?: () => void;
  isSavingDraft?: boolean;
  canSubmitApproval?: boolean;
  onSubmitApproval?: (id: string) => void;
  canDiscard?: boolean;
  onDiscard?: (id: string) => void;
  canApprove?: boolean;
  onApprove?: (id: string) => void;
  canReceive?: boolean;
  onReceive?: (order: Order) => void;
  onConfirmDelivery?: (order: Order) => void;
  onCancelOrder?: (order: Order) => void;
}

export const PODetailHeader: React.FC<PODetailHeaderProps> = ({
  order,
  onBack,
  onSaveDraft,
  isSavingDraft = false,
  canSubmitApproval = false,
  onSubmitApproval,
  canDiscard = false,
  onDiscard,
  canApprove = false,
  onApprove,
  canReceive = false,
  onReceive,
  onConfirmDelivery,
  onCancelOrder,
}) => {
  const { t } = useI18n();
  const { status, id, order_number } = order;

  return (
    <div className="w-full">
      <ViewHeaderBreadcrumbs
        breadcrumbs={[
          { label: t('procurement.ordersTab'), onClick: onBack },
          { label: order_number, isCurrent: true },
        ]}
        onBack={onBack}
        actions={
          <div className="flex items-center flex-wrap gap-2">
            <StatusBadge status={status} size="sm" />

            {/* Save Draft */}
            {status === 'draft' && onSaveDraft && (
              <button
                onClick={onSaveDraft}
                disabled={isSavingDraft}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-xs transition-all active:scale-98 disabled:opacity-50 cursor-pointer"
              >
                {isSavingDraft ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>{t('procurement.saveDraft')}</span>
              </button>
            )}

            {/* Submit for Approval */}
            {status === 'draft' && canSubmitApproval && (
              <button
                onClick={() => onSubmitApproval?.(id)}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-semibold shadow-xs transition-all active:scale-98 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t('procurement.submitForApproval')}</span>
              </button>
            )}

            {/* Approve Order */}
            {status === 'pending_approval' && canApprove && (
              <button
                onClick={() => onApprove?.(id)}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold shadow-xs transition-all active:scale-98 cursor-pointer"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>{t('procurement.approveOrder')}</span>
              </button>
            )}

            {/* Confirm Delivery */}
            {status === 'approved' && onConfirmDelivery && (
              <button
                onClick={() => onConfirmDelivery(order)}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold shadow-xs transition-all active:scale-98 cursor-pointer"
              >
                <Truck className="w-3.5 h-3.5" />
                <span>{t('procurement.confirmDelivery')}</span>
              </button>
            )}

            {/* Proceed to Intake */}
            {canReceive && (
              <button
                onClick={() => onReceive?.(order)}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-xs transition-all active:scale-98 cursor-pointer"
              >
                <PackageCheck className="w-3.5 h-3.5" />
                <span>{t('procurement.proceedToIntake')}</span>
              </button>
            )}

            {/* Print PO */}
            <button
              onClick={() => window.print()}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-surface border border-border rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-surface-elevated transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t('procurement.printPo')}</span>
            </button>

            {/* Discard Draft */}
            {status === 'draft' && canDiscard && (
              <button
                onClick={async () => {
                  const ok = await dialog.confirm(t('procurement.discardDraftConfirm'), 'danger');
                  if (ok) onDiscard?.(id);
                }}
                className="flex items-center space-x-1.5 px-2.5 py-1.5 bg-surface-elevated hover:bg-rose-900/30 border border-border text-rose-400 rounded-xl text-xs font-semibold transition-all active:scale-98 cursor-pointer"
                title={t('procurement.discardDraft')}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('procurement.discardDraft')}</span>
              </button>
            )}

            {/* Cancel Order */}
            {(status === 'approved' || status === 'in_progress') && onCancelOrder && (
              <button
                onClick={() => onCancelOrder(order)}
                className="flex items-center space-x-1.5 px-2.5 py-1.5 bg-surface-elevated hover:bg-rose-900/30 border border-border text-rose-400 rounded-xl text-xs font-semibold transition-all active:scale-98 cursor-pointer"
                title={t('procurement.cancelOrder')}
              >
                <Ban className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('procurement.cancelOrder')}</span>
              </button>
            )}
          </div>
        }
      />
    </div>
  );
};
