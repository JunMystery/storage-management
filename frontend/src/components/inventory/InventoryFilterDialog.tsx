import React, { useMemo } from 'react';
import { FilterDialog, FilterChipItem } from '../common/FilterDialog';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { Category } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { Layers, AlertTriangle, Scale } from 'lucide-react';

export interface InventoryFilterState {
  categoryId: string;
  category: string;
  stockLevel: string;
  unitOfMeasure: string;
  serialization: string;
}

export const DEFAULT_INVENTORY_FILTERS: InventoryFilterState = {
  categoryId: 'all',
  category: 'all',
  stockLevel: 'all',
  unitOfMeasure: 'all',
  serialization: 'all',
};

interface InventoryFilterDialogProps {
  isOpen: boolean;
  onClose: () => void;
  filters: InventoryFilterState;
  categoriesList?: Category[];
  onUpdateFilter: (key: keyof InventoryFilterState, val: string) => void;
  onResetFilters: () => void;
  matchCount?: number;
  totalCount?: number;
}

export function countActiveInventoryFilters(filters: InventoryFilterState): number {
  let count = 0;
  if (filters.categoryId !== 'all') count++;
  else if (filters.category !== 'all') count++;
  if (filters.stockLevel !== 'all') count++;
  if (filters.unitOfMeasure !== 'all') count++;
  if (filters.serialization !== 'all') count++;
  return count;
}

export const InventoryFilterDialog: React.FC<InventoryFilterDialogProps> = ({
  isOpen,
  onClose,
  filters,
  categoriesList,
  onUpdateFilter,
  onResetFilters,
  matchCount,
  totalCount,
}) => {
  const { t } = useI18n();

  const STOCK_PILLS: Array<{ value: string; label: string; dotClass: string; activeClass: string }> = useMemo(() => [
    { value: 'all', label: t('modules.inventory.allStockLevels'), dotClass: 'bg-slate-400', activeClass: 'bg-slate-700 text-white border-slate-500' },
    { value: 'in_stock', label: t('modules.inventory.optimalStock'), dotClass: 'bg-emerald-400', activeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60' },
    { value: 'low_stock', label: t('modules.inventory.lowStock'), dotClass: 'bg-amber-400', activeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/60' },
    { value: 'out_of_stock', label: t('modules.inventory.outOfStock'), dotClass: 'bg-rose-400', activeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/60' },
  ], [t]);

  const TRACKING_PILLS: Array<{ value: string; label: string }> = useMemo(() => [
    { value: 'all', label: t('modules.inventory.allTypes') },
    { value: 'serialized', label: t('modules.assets.title') },
    { value: 'bulk', label: t('modules.inventory.consumablePart') },
  ], [t]);

  const uomOptions: ComboBoxOption[] = useMemo(() => [
    { value: 'all', label: t('modules.inventory.allUom') },
    { value: 'pcs', label: 'pcs' },
    { value: 'meters', label: 'meters' },
    { value: 'rolls', label: 'rolls' },
    { value: 'boxes', label: 'boxes' },
    { value: 'packs', label: 'packs' },
  ], [t]);

  const categoryOptions: ComboBoxOption[] = useMemo(() => [
    { value: 'all', label: t('modules.inventory.allCategories') },
    ...(categoriesList && categoriesList.length > 0
      ? categoriesList.map((c) => ({
          value: c.id,
          label: c.name_path || c.name,
          sublabel: c.code ? `Code: ${c.code}` : undefined,
        }))
      : []),
  ], [categoriesList, t]);

  const activeChips: FilterChipItem[] = useMemo(() => {
    const chips: FilterChipItem[] = [];

    const activeCatId = filters.categoryId !== 'all' ? filters.categoryId : (filters.category !== 'all' ? filters.category : null);
    if (activeCatId) {
      const cat = categoriesList?.find((c) => c.id === activeCatId || c.name === activeCatId);
      chips.push({
        id: 'category',
        label: `${t('modules.inventory.category')}: ${cat?.name || activeCatId}`,
        onRemove: () => {
          onUpdateFilter('categoryId', 'all');
          onUpdateFilter('category', 'all');
        },
      });
    }

    if (filters.stockLevel !== 'all') {
      const sp = STOCK_PILLS.find((s) => s.value === filters.stockLevel);
      chips.push({
        id: 'stockLevel',
        label: `${t('modules.inventory.stockGauge')}: ${sp?.label || filters.stockLevel}`,
        onRemove: () => onUpdateFilter('stockLevel', 'all'),
      });
    }

    if (filters.unitOfMeasure !== 'all') {
      chips.push({
        id: 'uom',
        label: `${t('modules.inventory.unit')}: ${filters.unitOfMeasure}`,
        onRemove: () => onUpdateFilter('unitOfMeasure', 'all'),
      });
    }

    if (filters.serialization !== 'all') {
      const tp = TRACKING_PILLS.find((p) => p.value === filters.serialization);
      chips.push({
        id: 'serialization',
        label: `${t('modules.inventory.catalogItemType')}: ${tp?.label || filters.serialization}`,
        onRemove: () => onUpdateFilter('serialization', 'all'),
      });
    }

    return chips;
  }, [filters, categoriesList, STOCK_PILLS, TRACKING_PILLS, onUpdateFilter, t]);

  return (
    <FilterDialog
      isOpen={isOpen}
      title={t('modules.inventory.filterTitle')}
      activeChips={activeChips}
      matchCount={matchCount}
      totalCount={totalCount}
      onClose={onClose}
      onReset={onResetFilters}
    >
      <div className="space-y-4">
        {/* Section 1: Taxonomy Category */}
        <div className="p-3.5 rounded-xl bg-surface-elevated/40 border border-border/70 space-y-3">
          <div className="flex items-center gap-1.5 text-slate-300 font-bold uppercase tracking-wider text-[11px]">
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('modules.inventory.category')}</span>
          </div>
          <ComboBox
            options={categoryOptions}
            value={filters.categoryId !== 'all' ? filters.categoryId : filters.category}
            onChange={(val) => {
              if (categoriesList && categoriesList.some((c) => c.id === val)) {
                onUpdateFilter('categoryId', val);
                onUpdateFilter('category', 'all');
              } else {
                onUpdateFilter('category', val);
                onUpdateFilter('categoryId', 'all');
              }
            }}
            placeholder={t('modules.inventory.selectCategory')}
            searchPlaceholder={t('common.searchPlaceholder')}
          />
        </div>

        {/* Section 2: Stock Level Status Pills */}
        <div className="p-3.5 rounded-xl bg-surface-elevated/40 border border-border/70 space-y-2.5">
          <div className="flex items-center gap-1.5 text-slate-300 font-bold uppercase tracking-wider text-[11px]">
            <AlertTriangle className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('modules.inventory.stockGauge')}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STOCK_PILLS.map((pill) => {
              const isSelected = filters.stockLevel === pill.value;
              return (
                <button
                  key={pill.value}
                  type="button"
                  onClick={() => onUpdateFilter('stockLevel', pill.value)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold select-none transition-all duration-150 active:scale-95 ${
                    isSelected
                      ? `${pill.activeClass} shadow-sm ring-1 ring-emerald-500/30`
                      : 'bg-surface border-border text-slate-400 hover:text-slate-200 hover:bg-surface-elevated'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${pill.dotClass} ${isSelected ? 'animate-pulse' : ''}`} />
                  <span>{pill.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 3: Unit & Tracking */}
        <div className="p-3.5 rounded-xl bg-surface-elevated/40 border border-border/70 space-y-3">
          <div className="flex items-center gap-1.5 text-slate-300 font-bold uppercase tracking-wider text-[11px]">
            <Scale className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('modules.inventory.specsProfileHeader')}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 font-medium mb-1 text-[11px]">
                {t('modules.inventory.unit')}
              </label>
              <ComboBox
                options={uomOptions}
                value={filters.unitOfMeasure}
                onChange={(val) => onUpdateFilter('unitOfMeasure', val)}
                placeholder={t('modules.inventory.allUom')}
              />
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1 text-[11px]">
                {t('modules.inventory.catalogItemType')}
              </label>
              <div className="flex gap-1.5">
                {TRACKING_PILLS.map((pill) => {
                  const isSelected = filters.serialization === pill.value;
                  return (
                    <button
                      key={pill.value}
                      type="button"
                      onClick={() => onUpdateFilter('serialization', pill.value)}
                      className={`flex-1 py-1.5 px-2 rounded-lg border text-center text-xs font-medium transition-all active:scale-95 ${
                        isSelected
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60 font-semibold shadow-sm'
                          : 'bg-surface border-border text-slate-400 hover:text-slate-200 hover:bg-surface-elevated'
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </FilterDialog>
  );
};
