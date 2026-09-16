import React, { useState, useRef } from 'react';
import { QrCode, CornerDownLeft } from 'lucide-react';
import { Asset, Item } from '../../../types';
import { useI18n } from '../../../i18n/useI18n';

interface PutawayScanInputProps {
  assets: Asset[];
  items: Item[];
  onAddAsset: (asset: Asset) => void;
  onAddConsumable: (item: Item) => void;
  onDisambiguateSerials: (candidates: Asset[], sn: string) => void;
  onNotify: (msg: string, type: 'error' | 'success' | 'info') => void;
}

export const PutawayScanInput: React.FC<PutawayScanInputProps> = ({
  assets,
  items,
  onAddAsset,
  onAddConsumable,
  onDisambiguateSerials,
  onNotify,
}) => {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const processQuery = (raw: string) => {
    const term = raw.trim();
    if (!term) return;
    const lower = term.toLowerCase();

    // 1. Check Serial Number across assets (duplicate SN detection)
    const snMatches = assets.filter(
      (a) => a.serial_number && a.serial_number.toLowerCase() === lower
    );

    if (snMatches.length > 1) {
      onDisambiguateSerials(snMatches, term);
      setQuery('');
      return;
    }

    if (snMatches.length === 1) {
      onAddAsset(snMatches[0]);
      setQuery('');
      return;
    }

    // 2. Exact match on Asset Tag or Barcode or ID
    const assetMatch = assets.find(
      (a) =>
        (a.asset_tag && a.asset_tag.toLowerCase() === lower) ||
        (a.barcode && a.barcode.toLowerCase() === lower) ||
        a.id.toLowerCase() === lower
    );

    if (assetMatch) {
      onAddAsset(assetMatch);
      setQuery('');
      return;
    }

    // 3. Match consumable item by SKU, Barcode, ID or Name
    const itemMatch = items.find(
      (i) =>
        !i.is_serialized &&
        (i.sku.toLowerCase() === lower ||
          i.id.toLowerCase() === lower ||
          i.name.toLowerCase().includes(lower))
    );

    if (itemMatch) {
      onAddConsumable(itemMatch);
      setQuery('');
      return;
    }

    // 4. If query matched serialized item SKU without exact SN
    const serializedItemMatch = items.find(
      (i) => i.is_serialized && i.sku.toLowerCase() === lower
    );
    if (serializedItemMatch) {
      const candidates = assets.filter((a) => a.item_id === serializedItemMatch.id);
      if (candidates.length > 1) {
        onDisambiguateSerials(candidates, serializedItemMatch.sku);
        setQuery('');
        return;
      }
      if (candidates.length === 1) {
        onAddAsset(candidates[0]);
        setQuery('');
        return;
      }
    }

    onNotify(t('putaway.itemNotFound', { query: term }), 'error');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      processQuery(query);
    }
  };

  return (
    <div className="relative">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <QrCode className="w-4 h-4" />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('putaway.scanPlaceholder')}
            className="w-full pl-10 pr-20 py-2.5 bg-surface border border-border rounded-xl text-xs font-mono placeholder:font-sans placeholder:text-slate-400 text-foreground focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 shadow-sm transition-all"
          />
          <div className="absolute inset-y-0 right-2 flex items-center">
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-mono px-1.5 py-0.5 rounded bg-surface-elevated border border-border/80">
              <CornerDownLeft className="w-2.5 h-2.5" />
              <span>{t('putaway.enterHint')}</span>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => processQuery(query)}
          className="px-4 py-2.5 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5 shadow-sm transition-all text-xs shrink-0"
        >
          <span>{t('putaway.stageItemBtn')}</span>
        </button>
      </div>
    </div>
  );
};
