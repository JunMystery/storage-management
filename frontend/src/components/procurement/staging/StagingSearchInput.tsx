import React, { useState, useRef, useEffect } from 'react';
import { ScanBarcode, Package, CornerDownLeft } from 'lucide-react';
import { Item } from '../../../types';
import { useI18n } from '../../../i18n/useI18n';

interface StagingSearchInputProps {
  items: Item[];
  onSelectItem: (item: Item) => void;
  isLoading?: boolean;
  placeholder?: string;
}

export const StagingSearchInput: React.FC<StagingSearchInputProps> = ({
  items,
  onSelectItem,
  isLoading = false,
  placeholder,
}) => {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Global '/' keyboard shortcut to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== inputRef.current && !(document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredItems = React.useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    return items
      .filter((it) => {
        const name = (it.name || '').toLowerCase();
        const sku = (it.sku || '').toLowerCase();
        const id = (it.id || '').toLowerCase();
        return name.includes(trimmed) || sku.includes(trimmed) || id.includes(trimmed);
      })
      .slice(0, 8);
  }, [items, query]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && filteredItems.length > 0) {
      e.preventDefault();
      onSelectItem(filteredItems[0]);
      setQuery('');
      setIsOpen(false);
    }
  };

  const handleSelect = (item: Item) => {
    onSelectItem(item);
    setQuery('');
    setIsOpen(false);
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <div className="absolute left-3.5 text-slate-400 pointer-events-none flex items-center">
          <ScanBarcode className="w-5 h-5 text-emerald-400 animate-pulse" />
        </div>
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
          placeholder={placeholder || t('procurement.scanSearchPlaceholder')}
          className="w-full pl-11 pr-24 py-3 bg-surface border border-emerald-500/40 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 rounded-xl text-sm font-medium text-foreground placeholder-slate-400 shadow-lg shadow-emerald-950/10 transition-all outline-none"
        />
        <div className="absolute right-3 flex items-center gap-1.5 pointer-events-none">
          <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-surface-elevated border border-border text-slate-400">
            /
          </span>
          <CornerDownLeft className="w-3.5 h-3.5 text-slate-500" />
        </div>
      </div>

      {isOpen && query.trim() && (
        <div className="absolute z-50 left-0 right-0 mt-2 bg-surface-elevated border border-border rounded-xl shadow-2xl overflow-hidden backdrop-blur-md max-h-72 overflow-y-auto divide-y divide-border/50 animate-in fade-in slide-in-from-top-2 duration-150">
          {filteredItems.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-400">
              {isLoading ? t('common.loading') : t('common.noResults')}
            </div>
          ) : (
            filteredItems.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => handleSelect(item)}
                className={`w-full text-left px-4 py-2.5 flex items-center justify-between hover:bg-emerald-500/10 transition-colors ${
                  idx === 0 ? 'bg-surface/60' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0 text-emerald-400">
                    <Package className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-foreground truncate">{item.name}</div>
                    <div className="text-[11px] font-mono text-emerald-400/90">{item.sku}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-mono font-bold text-slate-300">
                    {item.total_on_hand ?? 0} {item.unit_of_measure || 'pcs'}
                  </span>
                  {item.category && (
                    <span className="text-[10px] text-slate-400 block">{item.category}</span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
