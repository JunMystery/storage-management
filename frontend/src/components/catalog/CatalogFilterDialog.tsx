import React, { useMemo } from 'react';
import { FilterDialog, FilterChipItem } from '../common/FilterDialog';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';
import { CONSUMABLE_CATEGORIES, ASSET_CATEGORIES } from './catalogConstants';
import { Layers, Server, Package, Building2 } from 'lucide-react';

export interface CatalogFilterState {
  type: 'all' | 'hardware' | 'consumable';
  category: string;
  manufacturer: string;
}

export const DEFAULT_CATALOG_FILTERS: CatalogFilterState = {
  type: 'all',
  category: 'all',
  manufacturer: 'all',
};

export const countActiveCatalogFilters = (filters: CatalogFilterState): number => {
  let count = 0;
  if (filters.type !== 'all') count++;
  if (filters.category !== 'all') count++;
  if (filters.manufacturer !== 'all' && filters.manufacturer.trim() !== '') count++;
  return count;
};

interface CatalogFilterDialogProps {
  isOpen: boolean;
  onClose: () => void;
  filters: CatalogFilterState;
  availableManufacturers: string[];
  onUpdateFilter: (key: keyof CatalogFilterState, val: any) => void;
  onResetFilters: () => void;
  matchCount?: number;
  totalCount?: number;
}

export const CatalogFilterDialog: React.FC<CatalogFilterDialogProps> = ({
  isOpen,
  onClose,
  filters,
  availableManufacturers,
  onUpdateFilter,
  onResetFilters,
  matchCount,
  totalCount,
}) => {
  const { t } = useI18n();

  const TYPE_PILLS = useMemo(() => [
    { value: 'all' as const, label: t('catalog.filterAllTypes'), icon: Layers },
    { value: 'hardware' as const, label: t('catalog.filterHardwareOnly'), icon: Server },
    { value: 'consumable' as const, label: t('catalog.filterConsumablesOnly'), icon: Package },
  ], [t]);

  const categoryOptions: ComboBoxOption[] = useMemo(() => {
    const opts: ComboBoxOption[] = [{ value: 'all', label: t('catalog.allCategories') }];
    let pool = [...ASSET_CATEGORIES, ...CONSUMABLE_CATEGORIES];
    if (filters.type === 'hardware') {
      pool = ASSET_CATEGORIES;
    } else if (filters.type === 'consumable') {
      pool = CONSUMABLE_CATEGORIES;
    }

    const seen = new Set<string>();
    pool.forEach((item) => {
      if (!seen.has(item.value)) {
        seen.add(item.value);
        opts.push(item);
      }
    });
    return opts;
  }, [filters.type, t]);

  const manufacturerOptions: ComboBoxOption[] = useMemo(() => {
    const opts: ComboBoxOption[] = [{ value: 'all', label: t('catalog.allManufacturers') }];
    availableManufacturers.forEach((m) => {
      if (m && m.trim()) {
        opts.push({ value: m, label: m });
      }
    });
    return opts;
  }, [availableManufacturers, t]);

  const activeChips: FilterChipItem[] = useMemo(() => {
    const chips: FilterChipItem[] = [];

    if (filters.type !== 'all') {
      const tp = TYPE_PILLS.find((p) => p.value === filters.type);
      chips.push({
        id: 'type',
        label: `${t('catalog.filterType')}: ${tp?.label || filters.type}`,
        onRemove: () => onUpdateFilter('type', 'all'),
      });
    }

    if (filters.category !== 'all') {
      const cat = categoryOptions.find((c) => c.value === filters.category);
      chips.push({
        id: 'category',
        label: `${t('catalog.filterCategory')}: ${cat?.label || filters.category}`,
        onRemove: () => onUpdateFilter('category', 'all'),
      });
    }

    if (filters.manufacturer !== 'all' && filters.manufacturer.trim() !== '') {
      chips.push({
        id: 'manufacturer',
        label: `${t('catalog.filterManufacturer')}: ${filters.manufacturer}`,
        onRemove: () => onUpdateFilter('manufacturer', 'all'),
      });
    }

    return chips;
  }, [filters, TYPE_PILLS, categoryOptions, onUpdateFilter, t]);

  return (
    <FilterDialog
      isOpen={isOpen}
      onClose={onClose}
      title={t('catalog.filterTitle')}
      activeChips={activeChips}
      matchCount={matchCount}
      totalCount={totalCount}
      onReset={onResetFilters}
    >
      <div className="space-y-4">
        {/* Section 1: Item Type Segmented Switch */}
        <div className="p-3.5 rounded-xl bg-surface-elevated/40 border border-border/70 space-y-2.5">
          <div className="flex items-center gap-1.5 text-slate-300 font-bold uppercase tracking-wider text-[11px]">
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('catalog.filterType')}</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-surface border border-border">
            {TYPE_PILLS.map((pill) => {
              const isSelected = filters.type === pill.value;
              const Icon = pill.icon;
              return (
                <button
                  key={pill.value}
                  type="button"
                  onClick={() => onUpdateFilter('type', pill.value)}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all duration-200 active:scale-95 ${
                    isSelected
                      ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-surface-elevated'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{pill.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Category Taxonomy */}
        <div className="p-3.5 rounded-xl bg-surface-elevated/40 border border-border/70 space-y-2">
          <div className="flex items-center gap-1.5 text-slate-300 font-bold uppercase tracking-wider text-[11px]">
            <Package className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('catalog.filterCategory')}</span>
          </div>
          <ComboBox
            options={categoryOptions}
            value={filters.category}
            onChange={(val) => onUpdateFilter('category', val)}
            placeholder={t('catalog.allCategories')}
            searchPlaceholder={t('common.searchPlaceholder')}
          />
        </div>

        {/* Section 3: Manufacturer */}
        <div className="p-3.5 rounded-xl bg-surface-elevated/40 border border-border/70 space-y-2">
          <div className="flex items-center gap-1.5 text-slate-300 font-bold uppercase tracking-wider text-[11px]">
            <Building2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('catalog.filterManufacturer')}</span>
          </div>
          <ComboBox
            options={manufacturerOptions}
            value={filters.manufacturer}
            onChange={(val) => onUpdateFilter('manufacturer', val)}
            placeholder={t('catalog.allManufacturers')}
            searchPlaceholder={t('common.searchPlaceholder')}
          />
        </div>
      </div>
    </FilterDialog>
  );
};
