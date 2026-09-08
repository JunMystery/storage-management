import React, { useMemo } from 'react';
import { Location, Category } from '../../types';
import { FilterDialog, FilterChipItem } from '../common/FilterDialog';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';
import { Layers, Activity, MapPin, X } from 'lucide-react';

export interface AssetFilterState {
  deviceType: string;
  status: string;
  locationId: string;
  categoryId: string;
  formFactorU: string;
  manufacturer: string;
}

export const DEFAULT_ASSET_FILTERS: AssetFilterState = {
  deviceType: 'all',
  status: 'all',
  locationId: '',
  categoryId: 'all',
  formFactorU: 'all',
  manufacturer: '',
};

interface AssetFilterDialogProps {
  isOpen: boolean;
  onClose: () => void;
  filters: AssetFilterState;
  onUpdateFilter: (key: keyof AssetFilterState, val: string) => void;
  onResetFilters: () => void;
  locationsList: Location[];
  categoriesList?: Category[];
  matchCount?: number;
  totalCount?: number;
}

export function countActiveAssetFilters(filters: AssetFilterState): number {
  let count = 0;
  if (filters.deviceType !== 'all') count++;
  if (filters.status !== 'all') count++;
  if (filters.locationId !== '') count++;
  if (filters.categoryId && filters.categoryId !== 'all') count++;
  if (filters.formFactorU !== 'all') count++;
  if (filters.manufacturer.trim() !== '') count++;
  return count;
}

const U_PILL_OPTIONS = ['all', '1', '2', '3', '4', '8'];

export const AssetFilterDialog: React.FC<AssetFilterDialogProps> = ({
  isOpen,
  onClose,
  filters,
  onUpdateFilter,
  onResetFilters,
  locationsList,
  categoriesList,
  matchCount,
  totalCount,
}) => {
  const { t } = useI18n();

  const STATUS_PILLS: Array<{ value: string; label: string; dotClass: string; activeClass: string }> = useMemo(() => [
    { value: 'all', label: t('assets.allStatuses'), dotClass: 'bg-slate-400', activeClass: 'bg-slate-700 text-white border-slate-500' },
    { value: 'available', label: t('assets.available'), dotClass: 'bg-emerald-400', activeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60' },
    { value: 'deployed', label: t('assets.deployed'), dotClass: 'bg-sky-400', activeClass: 'bg-sky-500/20 text-sky-300 border-sky-500/60' },
    { value: 'on_maintenance', label: t('assets.onMaintenance'), dotClass: 'bg-amber-400', activeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/60' },
    { value: 'broken', label: t('assets.broken'), dotClass: 'bg-rose-400', activeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/60' },
    { value: 'reserved', label: t('assets.reserved'), dotClass: 'bg-purple-400', activeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/60' },
    { value: 'disposed', label: t('assets.disposed'), dotClass: 'bg-zinc-500', activeClass: 'bg-zinc-800 text-zinc-300 border-zinc-600' },
  ], [t]);

  const deviceTypeOptions: ComboBoxOption[] = useMemo(() => [
    { value: 'all', label: t('assets.allDeviceTypes') },
    { value: 'server', label: t('assets.deviceTypes.server') },
    { value: 'switch', label: t('assets.deviceTypes.switch') },
    { value: 'router', label: t('assets.deviceTypes.router') },
    { value: 'storage', label: t('assets.deviceTypes.storage') },
    { value: 'firewall', label: t('assets.deviceTypes.firewall') },
    { value: 'pdu', label: t('assets.deviceTypes.pdu') },
  ], [t]);

  const categoryOptions: ComboBoxOption[] = useMemo(() => [
    { value: 'all', label: t('assets.allCategories') },
    ...(categoriesList || []).map((cat) => ({
      value: cat.id,
      label: cat.name_path || cat.name,
      sublabel: cat.code ? `Code: ${cat.code}` : undefined,
    })),
  ], [categoriesList, t]);

  const locationOptions: ComboBoxOption[] = useMemo(() => [
    { value: '', label: t('assets.allLocations') },
    ...locationsList.map((loc) => ({
      value: loc.id,
      label: `${loc.name_path || loc.name} (${loc.location_type})`,
      sublabel: loc.code ? `Code: ${loc.code}` : undefined,
    })),
  ], [locationsList, t]);

  const activeChips: FilterChipItem[] = useMemo(() => {
    const chips: FilterChipItem[] = [];

    if (filters.categoryId && filters.categoryId !== 'all') {
      const cat = categoriesList?.find((c) => c.id === filters.categoryId);
      chips.push({
        id: 'category',
        label: `${t('assets.category')}: ${cat?.name || filters.categoryId}`,
        onRemove: () => onUpdateFilter('categoryId', 'all'),
      });
    }
    if (filters.deviceType !== 'all') {
      const opt = deviceTypeOptions.find((d) => d.value === filters.deviceType);
      chips.push({
        id: 'deviceType',
        label: `${t('assets.deviceType')}: ${opt?.label || filters.deviceType}`,
        onRemove: () => onUpdateFilter('deviceType', 'all'),
      });
    }
    if (filters.status !== 'all') {
      const st = STATUS_PILLS.find((s) => s.value === filters.status);
      chips.push({
        id: 'status',
        label: `${t('core.common.status')}: ${st?.label || filters.status}`,
        onRemove: () => onUpdateFilter('status', 'all'),
      });
    }
    if (filters.locationId !== '') {
      const loc = locationsList.find((l) => l.id === filters.locationId);
      chips.push({
        id: 'location',
        label: `${t('assets.placement')}: ${loc?.name || filters.locationId}`,
        onRemove: () => onUpdateFilter('locationId', ''),
      });
    }
    if (filters.formFactorU !== 'all') {
      chips.push({
        id: 'formFactorU',
        label: `${t('assets.formFactor')}: ${filters.formFactorU}U`,
        onRemove: () => onUpdateFilter('formFactorU', 'all'),
      });
    }
    if (filters.manufacturer.trim() !== '') {
      chips.push({
        id: 'manufacturer',
        label: `${t('assets.manufacturer')}: ${filters.manufacturer}`,
        onRemove: () => onUpdateFilter('manufacturer', ''),
      });
    }
    return chips;
  }, [filters, categoriesList, deviceTypeOptions, STATUS_PILLS, locationsList, onUpdateFilter, t]);

  return (
    <FilterDialog
      isOpen={isOpen}
      title={t('assets.filterTitle')}
      activeChips={activeChips}
      matchCount={matchCount}
      totalCount={totalCount}
      onClose={onClose}
      onReset={onResetFilters}
    >
      <div className="space-y-4">
        {/* Section 1: Taxonomy & Device Type */}
        <div className="p-3.5 rounded-xl bg-surface-elevated/40 border border-border/70 space-y-3">
          <div className="flex items-center gap-1.5 text-slate-300 font-bold uppercase tracking-wider text-[11px]">
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('assets.category')} & {t('assets.deviceType')}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 font-medium mb-1 text-[11px]">
                {t('assets.category')}
              </label>
              <ComboBox
                options={categoryOptions}
                value={filters.categoryId}
                onChange={(val) => onUpdateFilter('categoryId', val)}
                placeholder={t('assets.allCategories')}
                searchPlaceholder={t('common.searchPlaceholder')}
              />
            </div>
            <div>
              <label className="block text-slate-400 font-medium mb-1 text-[11px]">
                {t('assets.deviceType')}
              </label>
              <ComboBox
                options={deviceTypeOptions}
                value={filters.deviceType}
                onChange={(val) => onUpdateFilter('deviceType', val)}
                placeholder={t('assets.allDeviceTypes')}
              />
            </div>
          </div>
        </div>

        {/* Section 2: Operational Status Pills */}
        <div className="p-3.5 rounded-xl bg-surface-elevated/40 border border-border/70 space-y-2.5">
          <div className="flex items-center gap-1.5 text-slate-300 font-bold uppercase tracking-wider text-[11px]">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('core.common.status')}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STATUS_PILLS.map((pill) => {
              const isSelected = filters.status === pill.value;
              return (
                <button
                  key={pill.value}
                  type="button"
                  onClick={() => onUpdateFilter('status', pill.value)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold select-none transition-all duration-150 active:scale-95 ${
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

        {/* Section 3: Physical Placement & Dimensions */}
        <div className="p-3.5 rounded-xl bg-surface-elevated/40 border border-border/70 space-y-3">
          <div className="flex items-center gap-1.5 text-slate-300 font-bold uppercase tracking-wider text-[11px]">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('assets.placement')}</span>
          </div>

          <div>
            <label className="block text-slate-400 font-medium mb-1 text-[11px]">
              {t('assets.targetRack')}
            </label>
            <ComboBox
              options={locationOptions}
              value={filters.locationId}
              onChange={(val) => onUpdateFilter('locationId', val)}
              placeholder={t('assets.allLocations')}
              searchPlaceholder={t('common.searchPlaceholder')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 font-medium mb-1 text-[11px]">
                {t('assets.formFactor')}
              </label>
              <div className="grid grid-cols-6 gap-1">
                {U_PILL_OPTIONS.map((u) => {
                  const isSelected = filters.formFactorU === u;
                  return (
                    <button
                      key={u}
                      type="button"
                      onClick={() => onUpdateFilter('formFactorU', u)}
                      className={`py-1 rounded-lg text-center text-xs font-mono font-semibold border transition-all active:scale-90 ${
                        isSelected
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/60 shadow-sm'
                          : 'bg-surface border-border text-slate-400 hover:text-slate-200 hover:bg-surface-elevated'
                      }`}
                    >
                      {u === 'all' ? 'All' : `${u}U`}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1 text-[11px]">
                {t('assets.manufacturer')}
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Dell, Cisco, HP..."
                  value={filters.manufacturer}
                  onChange={(e) => onUpdateFilter('manufacturer', e.target.value)}
                  className="w-full bg-surface border border-border rounded-xl px-3 py-1.5 text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-xs transition-colors"
                />
                {filters.manufacturer && (
                  <button
                    type="button"
                    onClick={() => onUpdateFilter('manufacturer', '')}
                    className="absolute right-2.5 top-2 text-slate-400 hover:text-foreground"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </FilterDialog>
  );
};
