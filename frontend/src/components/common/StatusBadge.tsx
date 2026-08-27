import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  PackageCheck,
  Ban,
} from 'lucide-react';
import { resolveStatusVariant } from '../../theme/variants';
import { useI18n } from '../../i18n/useI18n';

interface StatusBadgeProps {
  status: string;
  type?: 'order_status' | 'order_type' | 'stock' | 'movement_type' | 'payment';
  size?: 'sm' | 'md';
  className?: string;
}

const statusTranslationKeyMap: Record<string, string> = {
  // Asset lifecycle statuses
  in_stock: 'assets.inStock',
  available: 'assets.available',
  deployed: 'assets.deployed',
  active: 'assets.active',
  in_repair: 'assets.inRepair',
  on_maintenance: 'assets.onMaintenance',
  broken: 'assets.broken',
  reserved: 'assets.reserved',
  decommissioned: 'assets.decommissioned',
  decommission: 'assets.decommissioned',
  disposed: 'assets.disposed',

  // Inventory / stock levels
  optimal: 'inventory.optimalStock',
  low_stock: 'inventory.lowStock',
  out_of_stock: 'inventory.outOfStock',
  overstock: 'inventory.overstock',

  // Logistics & transaction movement types
  inbound_po: 'procurement.inboundPo',
  outbound_dispatch: 'procurement.outboundRma',
  receive: 'transactions.inbound',
  inbound: 'transactions.inbound',
  dispatch: 'transactions.outbound',
  outbound: 'transactions.outbound',
  relocate: 'transactions.relocation',
  mount: 'transactions.deployment',
  unmount: 'transactions.unmount',
  rma_out: 'transactions.rmaOut',
  rma_in: 'transactions.rmaIn',
  adjust: 'transactions.adjustment',
  audit_reconciliation: 'transactions.adjustment',

  // Order, invoice & workflow lifecycle statuses
  draft: 'common.draft',
  pending_approval: 'common.pendingApproval',
  approved: 'common.approved',
  in_progress: 'common.inProgress',
  completed: 'common.completed',
  cancelled: 'common.cancelled',
  rejected: 'common.rejected',
  paid: 'common.paid',
  partially_paid: 'common.partiallyPaid',
  unpaid: 'common.unpaid',
  void: 'common.void',

  // Audit resolution statuses
  matched: 'audits.matched',
  pending: 'audits.pending',
  resolved: 'audits.resolved',
  discrepancy: 'audits.discrepancy',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  className = '',
}) => {
  const { t } = useI18n();
  const s = status ? status.toLowerCase() : '';
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]';
  const resolved = resolveStatusVariant(status);

  const displayLabel = statusTranslationKeyMap[s]
    ? t(statusTranslationKeyMap[s])
    : resolved.label;

  let icon: React.ReactNode = null;
  if (['completed', 'approved', 'paid', 'optimal', 'in_stock', 'available', 'active', 'matched'].includes(s)) {
    icon = <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />;
  } else if (['pending_approval', 'in_progress', 'partially_paid', 'reserved'].includes(s)) {
    icon = <Clock className="w-3 h-3 text-sky-400 shrink-0" />;
  } else if (['draft', 'unpaid', 'low_stock'].includes(s)) {
    icon = <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />;
  } else if (['cancelled', 'void', 'rejected', 'out_of_stock'].includes(s)) {
    icon = <XCircle className="w-3 h-3 text-rose-400 shrink-0" />;
  } else if (['inbound_po', 'receive', 'inbound'].includes(s)) {
    icon = <ArrowDownLeft className="w-3 h-3 text-emerald-400 shrink-0" />;
  } else if (['outbound_dispatch', 'dispatch', 'outbound'].includes(s)) {
    icon = <ArrowUpRight className="w-3 h-3 text-indigo-400 shrink-0" />;
  } else if (['relocate', 'mount', 'unmount'].includes(s)) {
    icon = <RefreshCw className="w-3 h-3 text-cyan-400 shrink-0" />;
  } else if (['audit_reconciliation', 'adjust'].includes(s)) {
    icon = <PackageCheck className="w-3 h-3 text-amber-400 shrink-0" />;
  } else if (['decommission', 'decommissioned'].includes(s)) {
    icon = <Ban className="w-3 h-3 text-rose-400 shrink-0" />;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium uppercase tracking-wider capitalize ${sizeClasses} ${resolved.colorClasses} ${className}`}
    >
      {icon}
      <span>{displayLabel}</span>
    </span>
  );
};
