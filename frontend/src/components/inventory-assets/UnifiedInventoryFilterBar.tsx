import React, { useMemo } from 'react';
import { X, Server, Boxes, Layers } from 'lucide-react';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { Category, Location } from '../../types';
import { UnifiedInventoryFilters } from '../../types/unifiedInventory';
import { useI18n } from '../../i18n/useI18n';

interface UnifiedInventoryFilterBarProps {
  filters: UnifiedInventoryFilters;
  setFilters: React.Dispatch<React.SetStateAction<UnifiedInventoryFilters>>;
  categories: Category[];
  locations: Location[];
  onReset: () => void;
}

export const UnifiedInventoryFilterBar: React.FC<UnifiedInventoryFilterBarProps> = ({
  filters,
  setFilters,
  categories,
  locations,
  onReset,
}) => {
  const { t } = useI18n();

  // Category options for ComboBox
  const categoryOptions: ComboBoxOption[] = useMemo(() => {
    const opts: ComboBoxOption[] = [
      { value: 'all', label: t('assets.allCategories') || 'Tất cả danh mục' },
    ];
    for (const cat of categories) {
      opts.push({
        value: cat.id,
        label: cat.name_path || cat.name,
      });
    }
    return opts;
  }, [categories, t]);

  // Location options for ComboBox
  const locationOptions: ComboBoxOption[] = useMemo(() => {
    const opts: ComboBoxOption[] = [
      { value: 'all', label: t('common.all') + ' ' + (t('nav.locations') || 'vị trí') },
    ];
    const traverse = (locs: Location[]) => {
      for (const loc of locs) {
        opts.push({
          value: loc.id,
          label: loc.name,
        });
        if (loc.children) traverse(loc.children);
      }
    };
    traverse(locations);
    return opts;
  }, [locations, t]);

  // Status options for ComboBox
  const statusOptions: ComboBoxOption[] = useMemo(() => [
    { value: 'all', label: t('common.all') + ' ' + t('common.status') },
    { value: 'in_stock', label: t('assets.statusInStock') || 'Trong kho (In Stock)' },
    { value: 'deployed', label: t('assets.statusDeployed') || 'Đang sử dụng (Deployed)' },
    { value: 'maintenance', label: t('assets.statusMaintenance') || 'Bảo trì (Maintenance)' },
    { value: 'low_stock', label: 'Sắp hết hàng (Low Stock)' },
    { value: 'out_of_stock', label: 'Hết hàng (Out of Stock)' },
  ], [t]);

  const hasActiveFilters =
    filters.type !== 'all' ||
    filters.categoryId !== 'all' ||
    filters.locationId !== 'all' ||
    filters.status !== 'all' ||
    filters.stockAlert !== 'all';

  return (
    <div className="bg-surface border border-border rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs">
      {/* Type Pill Toggle */}
      <div className="flex items-center bg-surface-elevated p-0.5 rounded-lg border border-border">
        <button
          type="button"
          onClick={() => setFilters((prev) => ({ ...prev, type: 'all' }))}
          className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
            filters.type === 'all'
              ? 'bg-emerald-500 text-white shadow-xs'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>{t('common.all')}</span>
        </button>
        <button
          type="button"
          onClick={() => setFilters((prev) => ({ ...prev, type: 'asset' }))}
          className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
            filters.type === 'asset'
              ? 'bg-emerald-500 text-white shadow-xs'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Server className="w-3.5 h-3.5" />
          <span>{t('nav.assets')}</span>
        </button>
        <button
          type="button"
          onClick={() => setFilters((prev) => ({ ...prev, type: 'consumable' }))}
          className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
            filters.type === 'consumable'
              ? 'bg-emerald-500 text-white shadow-xs'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Boxes className="w-3.5 h-3.5" />
          <span>{t('nav.inventory')}</span>
        </button>
      </div>

      {/* ComboBox Filters */}
      <div className="flex items-center gap-2 flex-wrap flex-1 min-w-[280px]">
        <div className="w-48">
          <ComboBox
            options={categoryOptions}
            value={filters.categoryId}
            onChange={(val) => setFilters((prev) => ({ ...prev, categoryId: val }))}
            size="sm"
            placeholder={t('assets.allCategories') || 'Danh mục'}
          />
        </div>

        <div className="w-44">
          <ComboBox
            options={locationOptions}
            value={filters.locationId}
            onChange={(val) => setFilters((prev) => ({ ...prev, locationId: val }))}
            size="sm"
            placeholder={t('nav.locations') || 'Vị trí'}
          />
        </div>

        <div className="w-44">
          <ComboBox
            options={statusOptions}
            value={filters.status}
            onChange={(val) => setFilters((prev) => ({ ...prev, status: val }))}
            size="sm"
            placeholder={t('common.status')}
          />
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="flex items-center space-x-1 text-xs text-rose-400 hover:text-rose-300 px-2 py-1 rounded-md hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>{t('common.resetAll')}</span>
          </button>
        )}
      </div>
    </div>
  );
};
