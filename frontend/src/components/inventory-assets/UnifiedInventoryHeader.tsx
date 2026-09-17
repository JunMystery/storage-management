import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Plus,
  ChevronDown,
  RotateCw,
  Server,
  Boxes,
  Library,
  SlidersHorizontal,
} from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface UnifiedInventoryHeaderProps {
  totalCount: number;
  assetCount: number;
  itemCount: number;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeFilterCount: number;
  onOpenFilterDialog: () => void;
  onRefresh: () => void;
  onNewAsset: () => void;
  onNewConsumable: () => void;
  onOpenCatalog: () => void;
}

export const UnifiedInventoryHeader: React.FC<UnifiedInventoryHeaderProps> = ({
  totalCount,
  assetCount,
  itemCount,
  searchQuery,
  setSearchQuery,
  activeFilterCount,
  onOpenFilterDialog,
  onRefresh,
  onNewAsset,
  onNewConsumable,
  onOpenCatalog,
}) => {
  const { t } = useI18n();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border p-3.5 rounded-2xl shadow-sm">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
          <Boxes className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-bold text-foreground tracking-tight">
              {t('nav.inventoryAndAssets')}
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-surface-elevated text-slate-300 border border-border">
              {totalCount}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            {assetCount} {t('nav.assets').toLowerCase()} • {itemCount} {t('nav.inventory').toLowerCase()}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
        {/* Search Box */}
        <div className="relative flex-1 sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('common.searchPlaceholder')}
            className="w-full bg-surface-elevated/70 border border-border rounded-xl pl-9 pr-3 py-1.5 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>

        {/* Filter Trigger Button */}
        <button
          type="button"
          onClick={onOpenFilterDialog}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            activeFilterCount > 0
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-sm'
              : 'bg-surface-elevated text-slate-300 hover:text-white border-border'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{t('common.filter')}</span>
          {activeFilterCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-emerald-500 text-white text-[10px] flex items-center justify-center font-bold">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Refresh */}
        <button
          type="button"
          onClick={onRefresh}
          title={t('common.refresh')}
          className="p-2 rounded-xl bg-surface-elevated text-slate-300 hover:text-white border border-border transition-colors cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>

        {/* Action Dropdown "+ Thêm Mới" */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-900/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('common.create')}</span>
            <ChevronDown className="w-3.5 h-3.5 ml-0.5 opacity-80" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-surface border border-border rounded-xl shadow-xl py-1.5 z-40 animate-fadeIn">
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  onNewAsset();
                }}
                className="w-full px-3 py-2 text-left text-xs font-medium text-slate-200 hover:bg-surface-elevated hover:text-white flex items-center gap-2 cursor-pointer"
              >
                <Server className="w-3.5 h-3.5 text-emerald-400" />
                <span>+ {t('dashboard.newAsset')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  onNewConsumable();
                }}
                className="w-full px-3 py-2 text-left text-xs font-medium text-slate-200 hover:bg-surface-elevated hover:text-white flex items-center gap-2 cursor-pointer"
              >
                <Boxes className="w-3.5 h-3.5 text-teal-400" />
                <span>+ {t('inventory.createPORequisition')}</span>
              </button>
              <div className="my-1 border-t border-border" />
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  onOpenCatalog();
                }}
                className="w-full px-3 py-2 text-left text-xs font-medium text-slate-200 hover:bg-surface-elevated hover:text-white flex items-center gap-2 cursor-pointer"
              >
                <Library className="w-3.5 h-3.5 text-indigo-400" />
                <span>{t('nav.catalog')}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
