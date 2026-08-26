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

interface StatusBadgeProps {
  status: string;
  type?: 'order_status' | 'order_type' | 'stock' | 'movement_type' | 'payment';
  size?: 'sm' | 'md';
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  className = '',
}) => {
  const s = status ? status.toLowerCase() : '';
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]';
  const resolved = resolveStatusVariant(status);

  let icon: React.ReactNode = null;
  if (['completed', 'approved', 'paid', 'optimal', 'in_stock'].includes(s)) {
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
      <span>{resolved.label}</span>
    </span>
  );
};
