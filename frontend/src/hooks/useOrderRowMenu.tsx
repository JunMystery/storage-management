import { useCallback } from 'react';
import { Order } from '../types';
import { ContextMenuAction } from '../context/ContextMenuContext';
import { useI18n } from '../i18n/useI18n';
import { dialog } from '../context/DialogContext';
import {
  Info,
  CheckCircle,
  XCircle,
  Trash2,
  Truck,
  ArrowDownToLine,
  PackageCheck,
  Ban,
  Copy,
} from 'lucide-react';

export interface OrderRowMenuHandlers {
  onApprove?: (id: string) => void;
  onReject?: (id: string, reason?: string) => void;
  onReceive?: (ord: Order) => void;
  onSelectOrder?: (ord: Order) => void;
  onDiscard?: (id: string) => void;
  onConfirmDelivery?: (ord: Order) => void;
  onCancelOrder?: (ord: Order) => void;
}

export function useOrderRowMenu(handlers: OrderRowMenuHandlers) {
  const { t } = useI18n();

  const getOrderRowActions = useCallback(
    (ord: Order): ContextMenuAction[] => {
      const actions: ContextMenuAction[] = [
        {
          id: 'inspect',
          label: t('procurement.viewOrderDetails'),
          icon: <Info className="w-4 h-4 text-emerald-400" />,
          onClick: () => handlers.onSelectOrder?.(ord),
          variant: 'primary',
        },
      ];

      if (ord.status === 'pending_approval') {
        if (handlers.onApprove) {
          actions.push({
            id: 'approve',
            label: t('procurement.approveOrder'),
            icon: <CheckCircle className="w-4 h-4 text-sky-400" />,
            onClick: () => handlers.onApprove!(ord.id),
          });
        }
        if (handlers.onReject) {
          actions.push({
            id: 'reject',
            label: t('procurement.rejectOrder'),
            icon: <XCircle className="w-4 h-4 text-rose-400" />,
            onClick: async () => {
              const reason = await dialog.prompt(t('procurement.rejectReasonPrompt'));
              if (reason === null) return;
              handlers.onReject!(ord.id, reason || undefined);
            },
            variant: 'danger',
          });
        }
      }

      if (ord.status === 'draft' && handlers.onDiscard) {
        actions.push({
          id: 'discard',
          label: t('procurement.discardDraft'),
          icon: <Trash2 className="w-4 h-4 text-rose-400" />,
          onClick: async () => {
            const ok = await dialog.confirm(t('procurement.discardDraftConfirm'), 'danger');
            if (ok) {
              handlers.onDiscard!(ord.id);
            }
          },
          variant: 'danger',
        });
      }

      if (ord.status === 'approved') {
        if (handlers.onConfirmDelivery) {
          actions.push({
            id: 'confirm-delivery',
            label: t('procurement.confirmDelivery'),
            icon: <Truck className="w-4 h-4 text-sky-400" />,
            onClick: () => handlers.onConfirmDelivery!(ord),
          });
        }
      } else if (ord.status === 'in_progress' && handlers.onReceive) {
        actions.push({
          id: 'intake',
          label: t('procurement.proceedToIntake'),
          icon: <ArrowDownToLine className="w-4 h-4 text-emerald-400" />,
          onClick: () => handlers.onReceive!(ord),
        });
        actions.push({
          id: 'receive',
          label: t('procurement.receiveLineItems'),
          icon: <PackageCheck className="w-4 h-4 text-emerald-400" />,
          onClick: () => handlers.onReceive!(ord),
        });
      }

      if ((ord.status === 'approved' || ord.status === 'in_progress') && handlers.onCancelOrder) {
        actions.push({
          id: 'cancel',
          label: t('procurement.cancelOrder'),
          icon: <Ban className="w-4 h-4 text-rose-400" />,
          onClick: () => handlers.onCancelOrder!(ord),
          variant: 'danger',
        });
      }

      actions.push({
        id: 'copy-po',
        label: `${t('procurement.copyPoNumber')} (${ord.order_number})`,
        icon: <Copy className="w-4 h-4 text-slate-400" />,
        onClick: () => navigator.clipboard.writeText(ord.order_number),
        divider: true,
      });

      return actions;
    },
    [handlers, t]
  );

  return { getOrderRowActions };
}
