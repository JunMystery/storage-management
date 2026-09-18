import React from 'react';
import { MoreVertical } from 'lucide-react';
import { Order } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { useI18n } from '../../i18n/useI18n';

interface ProcurementOrderRowProps {
  ord: Order;
  idx: number;
  checked: boolean;
  onToggle: (id: string) => void;
  onSelectOrder?: (ord: Order) => void;
  getOrderRowActions: (ord: Order) => any;
  openContextMenu: (e: React.MouseEvent, items: any[], title?: string) => void;
}

export const ProcurementOrderRow: React.FC<ProcurementOrderRowProps> = ({
  ord,
  idx,
  checked,
  onToggle,
  onSelectOrder,
  getOrderRowActions,
  openContextMenu,
}) => {
  const { t, formatDate, formatCurrency } = useI18n();

  const totalUnits = (ord.items || []).reduce((sum, it) => sum + (it.quantity_requested || 0), 0);
  const rowTotal = (ord.items || []).reduce(
    (sum, it) => sum + (it.subtotal || (it.quantity_requested || 0) * (it.unit_price || 0)),
    0
  );

  return (
    <tr
      onClick={() => onSelectOrder?.(ord)}
      onContextMenu={(e) => openContextMenu(e, getOrderRowActions(ord), ord.order_number)}
      className={`table-row-hover animate-row-enter cursor-pointer group select-none ${checked ? 'bg-emerald-500/5' : ''}`}
      style={{ animationDelay: `${Math.min(idx * 35, 350)}ms` }}
    >
      <td className="px-3 py-3 text-center w-10" onClick={(e) => e.stopPropagation()}>
        <input
          type="checkbox"
          aria-label={`Select ${ord.order_number}`}
          className="rounded border-border text-emerald-500 focus:ring-emerald-500/20 bg-surface cursor-pointer"
          checked={checked}
          onChange={() => onToggle(ord.id)}
        />
      </td>
      <td className="px-5 py-3 font-mono whitespace-nowrap group-hover:underline transition-colors">
        <div className="flex flex-col">
          <span className="font-bold text-foreground">{ord.order_number}</span>
          {ord.vendor_po_number && (
            <span className="text-[11px] text-slate-400 font-mono">
              {t('procurement.vendorPoNumber')}: #{ord.vendor_po_number}
            </span>
          )}
        </div>
      </td>
      <td className="px-5 py-3 whitespace-nowrap">
        <StatusBadge status={ord.status} size="sm" />
      </td>
      <td className="px-5 py-3 text-xs text-slate-300 max-w-[130px] truncate whitespace-nowrap" title={ord.notes || '—'}>
        {ord.notes || '—'}
      </td>
      <td className="px-5 py-3 text-xs text-slate-200 font-mono whitespace-nowrap">
        {totalUnits.toLocaleString()}
      </td>
      <td className="px-5 py-3 text-xs font-mono font-bold text-emerald-400 whitespace-nowrap">
        {formatCurrency(rowTotal, ord.currency || 'USD')}
      </td>
      <td className="px-5 py-3 text-xs text-slate-300 whitespace-nowrap" title={ord.created_by_name || '—'}>
        {ord.created_by_name || '—'}
      </td>
      <td className="px-5 py-3 text-xs text-slate-400 font-mono whitespace-nowrap">
        {formatDate(ord.created_at)}
      </td>
      <td className="px-5 py-3 text-center whitespace-nowrap w-12" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            openContextMenu(e, getOrderRowActions(ord), ord.order_number);
          }}
          className="p-1.5 rounded-lg bg-surface-elevated/40 hover:bg-surface-elevated border border-border/60 text-slate-400 hover:text-white transition-colors cursor-pointer inline-flex items-center justify-center"
          title={t('common.actions')}
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      </td>
    </tr>
  );
};
