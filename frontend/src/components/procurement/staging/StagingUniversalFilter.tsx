import React from 'react';
import { Search, Filter, Warehouse, MapPin, RotateCcw } from 'lucide-react';
import { Location } from '../../../types';
import { useI18n } from '../../../i18n/useI18n';
import { ComboBox } from '../../common/ComboBox';

interface StagingUniversalFilterProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedSourceId: string;
  onSourceChange: (id: string) => void;
  stagingLocations: Location[];
  selectedType: 'all' | 'asset' | 'consumable';
  onTypeChange: (type: 'all' | 'asset' | 'consumable') => void;
  selectedStatus: 'all' | 'assigned' | 'unassigned';
  onStatusChange: (status: 'all' | 'assigned' | 'unassigned') => void;
  allLocations: Location[];
  onBatchApplyAll: (destId: string) => void;
  onResetFilters: () => void;
}

export const StagingUniversalFilter: React.FC<StagingUniversalFilterProps> = ({
  searchQuery,
  onSearchChange,
  selectedSourceId,
  onSourceChange,
  stagingLocations,
  selectedType,
  onTypeChange,
  selectedStatus,
  onStatusChange,
  allLocations,
  onBatchApplyAll,
  onResetFilters,
}) => {
  const { t } = useI18n();

  return (
    <div className="bg-surface border border-border rounded-2xl p-4 shadow-sm space-y-3">
      <div className="flex flex-col md:flex-row gap-3">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('procurement.universalFilterSearchPlaceholder')}
            className="w-full pl-9 pr-3 py-2 text-xs bg-surface-elevated border border-border rounded-xl text-foreground placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all font-mono"
          />
        </div>

        {/* Source staging location filter */}
        <div className="flex items-center gap-2 min-w-[240px]">
          <Warehouse className="w-4 h-4 text-emerald-400 shrink-0" />
          <ComboBox
            size="sm"
            value={selectedSourceId}
            onChange={(val) => onSourceChange(val || 'all')}
            options={[
              { value: 'all', label: t('procurement.allStagingAreas') },
              ...stagingLocations.map((loc) => ({
                value: loc.id,
                label: loc.name_path || loc.name,
                sublabel: loc.code ? `Code: ${loc.code}` : loc.location_type,
              })),
            ]}
            placeholder={t('procurement.allStagingAreas')}
            className="w-full"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/40 text-xs">
        {/* Filters pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-400 flex items-center gap-1 font-semibold text-[11px] uppercase tracking-wider">
            <Filter className="w-3 h-3 text-slate-400" />
            {t('procurement.itemTypeFilter')}:
          </span>
          <div className="inline-flex rounded-lg bg-surface-elevated p-0.5 border border-border">
            {(['all', 'asset', 'consumable'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => onTypeChange(type)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  selectedType === type
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'text-slate-400 hover:text-foreground'
                }`}
              >
                {type === 'all' && t('procurement.allItemTypes')}
                {type === 'asset' && t('procurement.serializedOnly')}
                {type === 'consumable' && t('procurement.consumablesOnly')}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-lg bg-surface-elevated p-0.5 border border-border ml-2">
            {(['all', 'assigned', 'unassigned'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => onStatusChange(status)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  selectedStatus === status
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-foreground'
                }`}
              >
                {status === 'all' && t('procurement.allAllocationStatus')}
                {status === 'assigned' && t('procurement.assignedOnly')}
                {status === 'unassigned' && t('procurement.unassignedOnly')}
              </button>
            ))}
          </div>
        </div>

        {/* Batch destination & reset actions */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 min-w-[210px]">
            <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <ComboBox
              size="sm"
              value=""
              onChange={(val) => {
                if (val) onBatchApplyAll(val);
              }}
              options={allLocations.map((loc) => ({
                value: loc.id,
                label: loc.name_path || loc.name,
                sublabel: loc.code ? `Code: ${loc.code}` : undefined,
              }))}
              placeholder={t('procurement.applyToAllLines')}
              className="w-full"
            />
          </div>

          <button
            type="button"
            onClick={onResetFilters}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-foreground hover:bg-surface-elevated transition-colors text-xs"
            title={t('common.reset')}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('common.reset')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
