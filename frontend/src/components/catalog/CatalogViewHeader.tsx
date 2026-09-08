import React from 'react';
import { Library, Plus, Filter, Search, RefreshCw, FileSpreadsheet, Network } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface CatalogViewHeaderProps {
  totalCount: number;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeFilterCount: number;
  onOpenFilterDialog: () => void;
  onOpenCreate: () => void;
  onOpenBatch: () => void;
  onRefresh: () => void;
  onNavigateCategories?: () => void;
}

export const CatalogViewHeader: React.FC<CatalogViewHeaderProps> = ({
  totalCount,
  searchQuery,
  setSearchQuery,
  activeFilterCount,
  onOpenFilterDialog,
  onOpenCreate,
  onOpenBatch,
  onRefresh,
  onNavigateCategories,
}) => {
  const { t } = useI18n();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
      {/* Title & Count Badge */}
      <div className="flex items-center space-x-2.5">
        <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <Library className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-base font-bold text-foreground">
              {t('catalog.title')}
            </h1>
            <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-surface-elevated text-emerald-400 border border-border">
              {totalCount}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 max-w-xl truncate">
            {t('catalog.subtitle')}
          </p>
        </div>
      </div>

      {/* Action Toolbar & Search */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('catalog.searchPlaceholder')}
            className="w-full bg-surface border border-border rounded-xl pl-9 pr-3.5 py-1.5 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>

        <button
          onClick={onOpenFilterDialog}
          className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-xl text-xs font-semibold shadow transition ${
            activeFilterCount > 0
              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 hover:bg-emerald-500/30'
              : 'bg-surface-elevated hover:bg-surface text-foreground border-border'
          }`}
        >
          <Filter className="w-4 h-4 text-emerald-400" />
          <span>{t('common.filter')}</span>
          {activeFilterCount > 0 && (
            <span className="px-1.5 py-0.2 bg-emerald-500 text-slate-950 font-bold rounded-full text-[10px]">
              {activeFilterCount}
            </span>
          )}
        </button>

        {onNavigateCategories && (
          <button
            onClick={onNavigateCategories}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-elevated hover:bg-surface text-foreground border border-border rounded-xl text-xs font-semibold shadow transition"
          >
            <Network className="w-4 h-4 text-emerald-400" />
            <span>{t('categories.manageCategories')}</span>
          </button>
        )}

        <button
          onClick={onOpenBatch}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-elevated hover:bg-surface text-foreground border border-border rounded-xl text-xs font-semibold shadow transition"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
          <span>{t('catalog.batchImport')}</span>
        </button>

        <button
          onClick={onOpenCreate}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-900/20 transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>{t('catalog.declareNew')}</span>
        </button>

        <button
          onClick={onRefresh}
          title={t('common.refresh')}
          className="p-1.5 rounded-xl bg-surface-elevated hover:bg-surface text-slate-400 hover:text-foreground border border-border transition"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
