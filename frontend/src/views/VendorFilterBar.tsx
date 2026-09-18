import React from 'react';
import { Search } from 'lucide-react';
import { ComboBox } from '../components/common/ComboBox';
import { useI18n } from '../i18n/useI18n';

interface VendorFilterBarProps {
  totalCount: number;
  activeCount: number;
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: 'all' | 'active' | 'inactive';
  onStatusFilterChange: (val: 'all' | 'active' | 'inactive') => void;
}

export const VendorFilterBar: React.FC<VendorFilterBarProps> = ({
  totalCount,
  activeCount,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
}) => {
  const { t } = useI18n();

  const statusOptions = [
    { value: 'all', label: t('vendors.filterAll') },
    { value: 'active', label: t('vendors.filterActive') },
    { value: 'inactive', label: t('vendors.filterInactive') },
  ];

  return (
    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-surface border border-border rounded-2xl p-3 sm:p-4">
      <div className="flex items-center gap-3 text-xs">
        <div className="px-3 py-1.5 rounded-xl bg-surface-elevated border border-border">
          <span className="text-foreground-muted">{t('vendors.totalVendors')}: </span>
          <span className="font-semibold text-foreground font-mono">{totalCount}</span>
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-surface-elevated border border-border">
          <span className="text-foreground-muted">{t('vendors.activeVendors')}: </span>
          <span className="font-semibold text-emerald-500 font-mono">{activeCount}</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-foreground-subtle" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('vendors.searchPlaceholder')}
            className="w-full bg-surface-elevated border border-border rounded-xl pl-9 pr-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-emerald-500 transition"
          />
        </div>
        <div className="w-44">
          <ComboBox
            value={statusFilter}
            onChange={(val) => onStatusFilterChange(val as any)}
            options={statusOptions}
            searchable={false}
          />
        </div>
      </div>
    </div>
  );
};
