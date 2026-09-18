import React from 'react';
import { MapPin, X } from 'lucide-react';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';
import { AssetFilterState } from './AssetFilterDialog';

const U_PILL_OPTIONS = ['all', '1', '2', '3', '4', '8'];

interface AssetFilterPlacementSectionProps {
  locationOptions: ComboBoxOption[];
  locationId: string;
  formFactorU: string;
  manufacturer: string;
  onUpdateFilter: (key: keyof AssetFilterState, val: string) => void;
}

export const AssetFilterPlacementSection: React.FC<AssetFilterPlacementSectionProps> = ({
  locationOptions,
  locationId,
  formFactorU,
  manufacturer,
  onUpdateFilter,
}) => {
  const { t } = useI18n();

  return (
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
          value={locationId}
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
              const isSelected = formFactorU === u;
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
              value={manufacturer}
              onChange={(e) => onUpdateFilter('manufacturer', e.target.value)}
              className="w-full bg-surface border border-border rounded-xl px-3 py-1.5 text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-xs transition-colors"
            />
            {manufacturer && (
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
  );
};
