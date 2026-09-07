import React, { useMemo } from 'react';
import { FilterDialog } from '../common/FilterDialog';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';
import { CONSUMABLE_CATEGORIES, ASSET_CATEGORIES } from './catalogConstants';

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
}

export const CatalogFilterDialog: React.FC<CatalogFilterDialogProps> = ({
  isOpen,
  onClose,
  filters,
  availableManufacturers,
  onUpdateFilter,
  onResetFilters,
}) => {
  const { t } = useI18n();

  const typeOptions: ComboBoxOption[] = [
    { value: 'all', label: t('catalog.filterAllTypes') },
    { value: 'hardware', label: t('catalog.filterHardwareOnly') },
    { value: 'consumable', label: t('catalog.filterConsumablesOnly') },
  ];

  const categoryOptions: ComboBoxOption[] = useMemo(() => {
    const opts: ComboBoxOption[] = [{ value: 'all', label: t('catalog.allCategories') }];
    const all = [...ASSET_CATEGORIES, ...CONSUMABLE_CATEGORIES];
    const seen = new Set<string>();
    all.forEach((item) => {
      if (!seen.has(item.value)) {
        seen.add(item.value);
        opts.push(item);
      }
    });
    return opts;
  }, [t]);

  const manufacturerOptions: ComboBoxOption[] = useMemo(() => {
    const opts: ComboBoxOption[] = [{ value: 'all', label: t('catalog.allManufacturers') }];
    availableManufacturers.forEach((m) => {
      if (m && m.trim()) {
        opts.push({ value: m, label: m });
      }
    });
    return opts;
  }, [availableManufacturers, t]);

  return (
    <FilterDialog
      isOpen={isOpen}
      onClose={onClose}
      title={t('catalog.filterTitle')}
      onReset={onResetFilters}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            {t('catalog.filterType')}
          </label>
          <ComboBox
            options={typeOptions}
            value={filters.type}
            onChange={(val) => onUpdateFilter('type', val)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            {t('catalog.filterCategory')}
          </label>
          <ComboBox
            options={categoryOptions}
            value={filters.category}
            onChange={(val) => onUpdateFilter('category', val)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            {t('catalog.filterManufacturer')}
          </label>
          <ComboBox
            options={manufacturerOptions}
            value={filters.manufacturer}
            onChange={(val) => onUpdateFilter('manufacturer', val)}
          />
        </div>
      </div>
    </FilterDialog>
  );
};
