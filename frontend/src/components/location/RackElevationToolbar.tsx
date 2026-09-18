import React from 'react';
import { Search, X, Columns, Lock, Unlock } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface RackElevationToolbarProps {
  rackName: string;
  rackNamePath?: string;
  totalU: number;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  selectedView: 'front' | 'rear' | 'split';
  onSelectedViewChange: (view: 'front' | 'rear' | 'split') => void;
  isEditMode: boolean;
  onToggleEditMode: () => void;
}

export const RackElevationToolbar: React.FC<RackElevationToolbarProps> = ({
  rackName,
  rackNamePath,
  totalU,
  searchQuery,
  onSearchQueryChange,
  selectedView,
  onSelectedViewChange,
  isEditMode,
  onToggleEditMode,
}) => {
  const { t } = useI18n();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
      <div>
        <div className="flex items-center space-x-2.5">
          <h2 className="text-xl font-bold text-foreground tracking-wide">{rackName}</h2>
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs px-2.5 py-0.5 rounded-full font-mono">
            {totalU}U
          </span>
        </div>
        {rackNamePath && (
          <span className="text-xs text-slate-400 font-mono mt-0.5 block">{rackNamePath}</span>
        )}
      </div>

      <div className="flex items-center flex-wrap gap-2">
        {/* Search Box */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder={t('locations.searchEquipment')}
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            className="pl-8 pr-7 py-1 bg-surface-elevated border border-border rounded-lg text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500 w-44 sm:w-52"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchQueryChange('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-foreground"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* View Mode Toggle */}
        <div className="bg-surface-elevated p-1 rounded-lg border border-border flex text-xs">
          <button
            onClick={() => onSelectedViewChange('front')}
            className={`px-2.5 py-1 rounded-md font-medium transition ${
              selectedView === 'front' ? 'bg-emerald-500 text-white shadow' : 'text-slate-400 hover:text-foreground'
            }`}
          >
            {t('locations.frontFace')}
          </button>
          <button
            onClick={() => onSelectedViewChange('rear')}
            className={`px-2.5 py-1 rounded-md font-medium transition ${
              selectedView === 'rear' ? 'bg-emerald-500 text-white shadow' : 'text-slate-400 hover:text-foreground'
            }`}
          >
            {t('locations.rearFace')}
          </button>
          <button
            onClick={() => onSelectedViewChange('split')}
            className={`px-2.5 py-1 rounded-md font-medium transition flex items-center gap-1 ${
              selectedView === 'split' ? 'bg-emerald-500 text-white shadow' : 'text-slate-400 hover:text-foreground'
            }`}
          >
            <Columns className="w-3 h-3" />
            <span className="hidden sm:inline">{t('locations.splitView')}</span>
          </button>
        </div>

        {/* Mount Mode Toggle */}
        <button
          onClick={onToggleEditMode}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
            isEditMode
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              : 'bg-surface-elevated text-slate-400 border-border hover:text-foreground'
          }`}
        >
          {isEditMode ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          <span>{isEditMode ? t('locations.mountModeOn') : t('locations.lockRack')}</span>
        </button>
      </div>
    </div>
  );
};
