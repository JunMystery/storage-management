import React from 'react';
import { Search, CheckSquare, Square } from 'lucide-react';
import { Asset } from '../types';
import { useI18n } from '../i18n/useI18n';

interface RelocateAssetSelectorProps {
  selectedAssetIds: string[];
  totalAvailableCount: number;
  filteredAssets: Asset[];
  assetSearch: string;
  onSearchChange: (q: string) => void;
  onToggleAsset: (id: string) => void;
  onSelectAllFiltered: () => void;
  onClearSelection: () => void;
}

export const RelocateAssetSelector: React.FC<RelocateAssetSelectorProps> = ({
  selectedAssetIds,
  totalAvailableCount,
  filteredAssets,
  assetSearch,
  onSearchChange,
  onToggleAsset,
  onSelectAllFiltered,
  onClearSelection,
}) => {
  const { t } = useI18n();

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider text-[10px]">
          Select Assets to Place ({selectedAssetIds.length}/{totalAvailableCount})
        </label>
        <div className="flex items-center space-x-2 text-[11px]">
          <button
            type="button"
            onClick={onSelectAllFiltered}
            className="text-sky-400 hover:underline font-semibold"
          >
            Select Filtered
          </button>
          <span className="text-slate-600">|</span>
          <button
            type="button"
            onClick={onClearSelection}
            className="text-slate-400 hover:text-foreground font-semibold"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="relative mb-2">
        <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
        <input
          type="text"
          value={assetSearch}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t('assets.searchDevicePlaceholder')}
          className="w-full bg-surface border border-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-sky-500 transition"
        />
      </div>

      <div className="max-h-[160px] overflow-y-auto border border-border rounded-xl divide-y divide-border bg-surface custom-scrollbar">
        {filteredAssets.length === 0 ? (
          <div className="p-4 text-center text-slate-400 text-xs">No assets match your search.</div>
        ) : (
          filteredAssets.map((asset) => {
            const isSelected = selectedAssetIds.includes(asset.id);
            return (
              <div
                key={asset.id}
                onClick={() => onToggleAsset(asset.id)}
                className={`flex items-center justify-between p-2.5 cursor-pointer text-xs transition ${
                  isSelected ? 'bg-sky-500/10 text-sky-300' : 'hover:bg-surface-elevated text-slate-300'
                }`}
              >
                <div className="flex items-center space-x-2.5 truncate">
                  {isSelected ? (
                    <CheckSquare className="w-4 h-4 text-sky-400 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                  <div className="truncate">
                    <span className="font-mono font-bold block truncate">{asset.asset_tag}</span>
                    <span className="text-[10px] text-slate-400 block truncate">
                      {asset.manufacturer} {asset.model_name} • SN: {asset.serial_number}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-surface-elevated border border-border shrink-0 ml-2">
                  {asset.status}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
