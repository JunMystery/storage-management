import React, { useMemo } from 'react';
import { FilterDialog } from '../common/FilterDialog';
import { useI18n } from '../../i18n/useI18n';
import { ShoppingCart, Send, Layers } from 'lucide-react';

export interface ProcurementFilterState {
  status: string;
  orderType: string;
}

export const DEFAULT_PROCUREMENT_FILTERS: ProcurementFilterState = {
  status: 'all',
  orderType: 'all',
};

export const countActiveProcurementFilters = (filters: ProcurementFilterState): number => {
  let count = 0;
  if (filters.status !== 'all') count++;
  if (filters.orderType !== 'all') count++;
  return count;
};

interface ProcurementFilterDialogProps {
  isOpen: boolean;
  onClose: () => void;
  filters: ProcurementFilterState;
  onUpdateFilter: (key: keyof ProcurementFilterState, val: string) => void;
  onResetFilters: () => void;
  matchCount?: number;
  totalCount?: number;
}

export const ProcurementFilterDialog: React.FC<ProcurementFilterDialogProps> = ({
  isOpen,
  onClose,
  filters,
  onUpdateFilter,
  onResetFilters,
  matchCount,
  totalCount,
}) => {
  const { t } = useI18n();

  const STATUS_OPTIONS = useMemo(
    () => [
      { value: 'all', label: t('procurement.allStatuses') },
      { value: 'draft', label: t('common.draft'), dotColor: 'bg-amber-400' },
      { value: 'pending_approval', label: t('common.pendingApproval'), dotColor: 'bg-sky-400' },
      { value: 'approved', label: t('common.approved'), dotColor: 'bg-emerald-400' },
      { value: 'in_progress', label: t('common.inProgress'), dotColor: 'bg-indigo-400' },
      { value: 'completed', label: t('common.completed'), dotColor: 'bg-teal-500' },
      { value: 'rejected', label: t('common.rejected'), dotColor: 'bg-rose-500' },
      { value: 'cancelled', label: t('common.cancelled'), dotColor: 'bg-slate-500' },
    ],
    [t]
  );

  const TYPE_OPTIONS = useMemo(
    () => [
      { value: 'all', label: t('procurement.allTypes'), icon: Layers },
      { value: 'inbound_po', label: t('procurement.inboundPo'), icon: ShoppingCart },
      { value: 'outbound_dispatch', label: t('procurement.outboundRma'), icon: Send },
    ],
    [t]
  );

  const activeCount = countActiveProcurementFilters(filters);

  return (
    <FilterDialog
      isOpen={isOpen}
      onClose={onClose}
      onReset={onResetFilters}
      activeCount={activeCount}
      matchCount={matchCount}
      totalCount={totalCount}
    >
      <div className="space-y-6">
        {/* Section 1: Order Status */}
        <div>
          <label className="text-xs font-semibold text-slate-300 mb-2.5 block">
            {t('procurement.filterByStatus')}
          </label>
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.map((opt) => {
              const isSelected = filters.status === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateFilter('status', opt.value)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all active:scale-95 ${
                    isSelected
                      ? 'bg-emerald-500/15 border-emerald-500/60 text-emerald-400 shadow-sm'
                      : 'bg-surface border-border text-slate-400 hover:text-foreground hover:bg-surface-elevated'
                  }`}
                >
                  {opt.dotColor && (
                    <span className={`w-2 h-2 rounded-full shrink-0 ${opt.dotColor}`} />
                  )}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Order Type */}
        <div>
          <label className="text-xs font-semibold text-slate-300 mb-2.5 block">
            {t('procurement.filterByType')}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {TYPE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isSelected = filters.orderType === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateFilter('orderType', opt.value)}
                  className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-medium border transition-all active:scale-95 text-left ${
                    isSelected
                      ? 'bg-emerald-500/15 border-emerald-500/60 text-emerald-400 shadow-sm'
                      : 'bg-surface border-border text-slate-400 hover:text-foreground hover:bg-surface-elevated'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </FilterDialog>
  );
};
