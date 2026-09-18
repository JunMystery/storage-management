import React from 'react';
import { Search } from 'lucide-react';
import { Order } from '../types';
import { ProcurementMetricStrip } from '../components/procurement/ProcurementMetricStrip';
import { FilterTriggerButton } from '../components/common/FilterTriggerButton';
import { ProcurementFilterState } from '../components/procurement/ProcurementFilterDialog';
import { useI18n } from '../i18n/useI18n';

export const filterProcurementOrders = (
  orders: Order[],
  filters: ProcurementFilterState,
  metricFilter: 'all' | 'active' | 'in_progress' | 'completed',
  searchQuery: string,
  currentDepartmentId: string | null
): Order[] => {
  return orders.filter((o) => {
    if (currentDepartmentId && o.department_id && o.department_id !== currentDepartmentId)
      return false;
    if (filters.status !== 'all' && o.status !== filters.status) return false;
    if (filters.orderType !== 'all' && o.order_type !== filters.orderType) return false;

    if (
      metricFilter === 'active' &&
      (o.status === 'completed' || o.status === 'cancelled' || o.status === 'rejected')
    )
      return false;
    if (
      metricFilter === 'in_progress' &&
      o.status !== 'in_progress' &&
      o.status !== 'approved'
    )
      return false;
    if (metricFilter === 'completed' && o.status !== 'completed') return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const num = (o.order_number || '').toLowerCase();
    const notes = (o.notes || '').toLowerCase();
    const creator = (o.created_by_name || '').toLowerCase();
    return num.includes(q) || notes.includes(q) || creator.includes(q);
  });
};

interface ProcurementMetricsBarProps {
  orders: Order[];
  metricFilter: 'all' | 'active' | 'in_progress' | 'completed';
  onSelectMetricFilter: (f: 'all' | 'active' | 'in_progress' | 'completed') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeFilterCount: number;
  onOpenFilterDialog: () => void;
}

export const ProcurementMetricsBar: React.FC<ProcurementMetricsBarProps> = ({
  orders,
  metricFilter,
  onSelectMetricFilter,
  searchQuery,
  onSearchChange,
  activeFilterCount,
  onOpenFilterDialog,
}) => {
  const { t } = useI18n();

  return (
    <>
      <ProcurementMetricStrip
        orders={orders}
        activeFilter={metricFilter}
        onSelectFilter={onSelectMetricFilter}
      />

      <div className="flex items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('procurement.searchOrdersPlaceholder')}
            className="w-full pl-10 pr-4 py-2 bg-surface border border-border focus:border-emerald-500 rounded-xl text-xs text-foreground placeholder-slate-400 outline-none shadow-sm transition-all"
          />
        </div>
        <FilterTriggerButton
          activeCount={activeFilterCount}
          onClick={onOpenFilterDialog}
          shortcutHint="F"
        />
      </div>
    </>
  );
};
