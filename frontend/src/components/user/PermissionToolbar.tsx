import React from 'react';
import { Search, X, AlertTriangle, ShieldCheck, Plus, Minus } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

export type PermissionFilterType =
  | 'all'
  | 'view'
  | 'create'
  | 'edit'
  | 'dangerous'
  | 'granted'
  | 'revoked';

interface PermissionToolbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeFilter: PermissionFilterType;
  onFilterChange: (f: PermissionFilterType) => void;
  onBatchGrantAction: (action: 'view' | 'create') => void;
  onRevokeDangerous: () => void;
  allPermsCount: number;
  grantedCount: number;
  dangerousCount: number;
}

export const PermissionToolbar: React.FC<PermissionToolbarProps> = ({
  searchQuery,
  onSearchChange,
  activeFilter,
  onFilterChange,
  onBatchGrantAction,
  onRevokeDangerous,
  allPermsCount,
  grantedCount,
  dangerousCount,
}) => {
  const { t } = useI18n();

  return (
    <div className="p-3 bg-surface border-b border-border space-y-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        {/* Search input with instant clear */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('users.searchPermissionsPlaceholder')}
            className="w-full bg-surface-elevated border border-border rounded-xl pl-8 pr-8 py-1.5 text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-2 text-slate-400 hover:text-foreground cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Action-based fast batch buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-semibold text-slate-400 hidden xl:inline">
            {t('users.batchActions')}:
          </span>
          <button
            type="button"
            onClick={() => onBatchGrantAction('view')}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/20 text-[11px] font-semibold transition cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>{t('users.batchGrantView')}</span>
          </button>
          <button
            type="button"
            onClick={() => onBatchGrantAction('create')}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-[11px] font-semibold transition cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>{t('users.batchGrantCreate')}</span>
          </button>
          <button
            type="button"
            onClick={onRevokeDangerous}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-[11px] font-semibold transition cursor-pointer"
          >
            <Minus className="w-3 h-3" />
            <span>{t('users.batchRevokeDangerous')}</span>
          </button>
        </div>
      </div>

      {/* 1-Click Status & Action Filter Pills */}
      <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
        <button
          type="button"
          onClick={() => onFilterChange('all')}
          className={`px-2.5 py-0.5 rounded-lg text-[11px] font-medium transition cursor-pointer ${
            activeFilter === 'all'
              ? 'bg-emerald-600 text-white font-bold shadow-sm'
              : 'bg-surface-elevated text-slate-400 hover:text-foreground border border-border'
          }`}
        >
          {t('users.filterAll')} ({allPermsCount})
        </button>

        <button
          type="button"
          onClick={() => onFilterChange('view')}
          className={`px-2.5 py-0.5 rounded-lg text-[11px] font-medium transition cursor-pointer ${
            activeFilter === 'view'
              ? 'bg-sky-600 text-white font-bold shadow-sm'
              : 'bg-surface-elevated text-sky-400 hover:text-sky-300 border border-border'
          }`}
        >
          {t('users.filterView')}
        </button>

        <button
          type="button"
          onClick={() => onFilterChange('create')}
          className={`px-2.5 py-0.5 rounded-lg text-[11px] font-medium transition cursor-pointer ${
            activeFilter === 'create'
              ? 'bg-emerald-600 text-white font-bold shadow-sm'
              : 'bg-surface-elevated text-emerald-400 hover:text-emerald-300 border border-border'
          }`}
        >
          {t('users.filterCreate')}
        </button>

        <button
          type="button"
          onClick={() => onFilterChange('edit')}
          className={`px-2.5 py-0.5 rounded-lg text-[11px] font-medium transition cursor-pointer ${
            activeFilter === 'edit'
              ? 'bg-amber-600 text-white font-bold shadow-sm'
              : 'bg-surface-elevated text-amber-400 hover:text-amber-300 border border-border'
          }`}
        >
          {t('users.filterEdit')}
        </button>

        <button
          type="button"
          onClick={() => onFilterChange('dangerous')}
          className={`flex items-center space-x-1 px-2.5 py-0.5 rounded-lg text-[11px] font-medium transition cursor-pointer ${
            activeFilter === 'dangerous'
              ? 'bg-rose-600 text-white font-bold shadow-sm'
              : 'bg-surface-elevated text-rose-400 hover:text-rose-300 border border-border'
          }`}
        >
          <AlertTriangle className="w-3 h-3" />
          <span>{t('users.filterDangerous')} ({dangerousCount})</span>
        </button>

        <button
          type="button"
          onClick={() => onFilterChange('granted')}
          className={`flex items-center space-x-1 px-2.5 py-0.5 rounded-lg text-[11px] font-medium transition cursor-pointer ${
            activeFilter === 'granted'
              ? 'bg-emerald-600 text-white font-bold shadow-sm'
              : 'bg-surface-elevated text-emerald-400 hover:text-emerald-300 border border-border'
          }`}
        >
          <ShieldCheck className="w-3 h-3" />
          <span>{t('users.filterGranted')} ({grantedCount})</span>
        </button>

        <button
          type="button"
          onClick={() => onFilterChange('revoked')}
          className={`px-2.5 py-0.5 rounded-lg text-[11px] font-medium transition cursor-pointer ${
            activeFilter === 'revoked'
              ? 'bg-slate-700 text-white font-bold shadow-sm'
              : 'bg-surface-elevated text-slate-400 hover:text-foreground border border-border'
          }`}
        >
          {t('users.filterRevoked')} ({allPermsCount - grantedCount})
        </button>
      </div>
    </div>
  );
};
