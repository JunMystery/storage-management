import React, { useState, useRef, useEffect } from 'react';
import { Location } from '../../types';
import { Search, ScanLine, Layers, Boxes } from 'lucide-react';
import { TransferRow } from './DispatchTransferTable';
import { useI18n } from '../../i18n/useI18n';

interface DispatchItemInputBarProps {
  catalog: TransferRow[];
  locations: Location[];
  onStageItem: (item: TransferRow) => void;
  onCollisionDetected: (code: string, candidates: TransferRow[]) => void;
}

export const DispatchItemInputBar: React.FC<DispatchItemInputBarProps> = ({
  catalog,
  locations,
  onStageItem,
  onCollisionDetected,
}) => {
  const { t } = useI18n();
  const [query, setQuery] = useState<string>('');
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [selectedDestId, setSelectedDestId] = useState<string>('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const trimmedQuery = query.trim().toLowerCase();

  // Filter matching candidates by Tag, SKU, Serial Number, or Name
  const matchingCandidates = React.useMemo(() => {
    if (!trimmedQuery) return [];
    return catalog.filter((item) => {
      const matchId = item.identifier.toLowerCase().includes(trimmedQuery);
      const matchName = item.name.toLowerCase().includes(trimmedQuery);
      return matchId || matchName;
    });
  }, [catalog, trimmedQuery]);

  // Barcode scanner handles submit on Enter
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!trimmedQuery) return;

      const exactMatches = catalog.filter(
        (item) => item.identifier.toLowerCase() === trimmedQuery
      );

      if (exactMatches.length === 1) {
        handleSelectItem(exactMatches[0]);
      } else if (exactMatches.length > 1) {
        onCollisionDetected(query.trim(), exactMatches);
        setIsOpen(false);
      } else if (matchingCandidates.length === 1) {
        handleSelectItem(matchingCandidates[0]);
      } else if (matchingCandidates.length > 1) {
        onCollisionDetected(query.trim(), matchingCandidates);
        setIsOpen(false);
      } else {
        // Fallback: create on-the-fly custom item
        const fallbackItem: TransferRow = {
          id: 'custom-' + Math.random().toString(36).substr(2, 9),
          type: 'asset',
          identifier: query.trim().toUpperCase(),
          name: query.trim().toUpperCase(),
          originLocation: 'Storage Depot',
          availableStock: 1,
          unit: 'unit',
          selected: true,
          transferQty: 1,
          destinationLocationId: selectedDestId || locations[0]?.id || '',
        };
        onStageItem(fallbackItem);
        setQuery('');
        setIsOpen(false);
      }
    }
  };

  const handleSelectItem = (item: TransferRow) => {
    const itemToStage: TransferRow = {
      ...item,
      id: item.id + '-' + Math.random().toString(36).substr(2, 5),
      selected: true,
      destinationLocationId: selectedDestId || locations[0]?.id || item.destinationLocationId || '',
    };
    onStageItem(itemToStage);
    setQuery('');
    setIsOpen(false);
    inputRef.current?.focus();
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="bg-surface border border-border rounded-2xl p-4 shadow-lg space-y-3 relative z-30">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
          <ScanLine className="w-4 h-4 text-emerald-400" />
          <span>{t('scanner.title')}</span>
        </h3>
        <span className="text-[10px] text-slate-400 font-mono">{t('scanner.subtitle')}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs relative">
        <div className="sm:col-span-3 relative">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              onKeyDown={handleKeyDown}
              placeholder={t('assets.searchPlaceholder')}
              className="w-full bg-surface-elevated border border-border focus:border-emerald-500 rounded-xl pl-9 pr-4 py-2 text-xs font-mono font-semibold text-foreground focus:outline-none transition shadow-inner"
            />
          </div>

          {/* Autocomplete Dropdown */}
          {isOpen && matchingCandidates.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-surface-elevated border border-border rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto z-50 divide-y divide-border/60 animate-modal-pop">
              {matchingCandidates.map((cand) => (
                <div
                  key={cand.id}
                  onClick={() => handleSelectItem(cand)}
                  className="flex items-center justify-between p-2.5 hover:bg-emerald-500/10 cursor-pointer transition text-xs group"
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    {cand.type === 'asset' ? (
                      <Layers className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    ) : (
                      <Boxes className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    )}
                    <span className="font-mono font-bold text-emerald-400">{cand.identifier}</span>
                    <span className="text-foreground truncate">{cand.name}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono shrink-0 ml-2">
                    {cand.originLocation}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <select
            value={selectedDestId}
            onChange={(e) => setSelectedDestId(e.target.value)}
            className="w-full bg-surface-elevated border border-border focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none"
          >
            <option value="">{t('transactions.destination')}...</option>
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
