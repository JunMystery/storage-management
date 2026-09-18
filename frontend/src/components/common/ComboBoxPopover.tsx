import React from 'react';
import { createPortal } from 'react-dom';
import { Search, X, Check } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { ComboBoxOption } from './ComboBox';

interface ComboBoxPopoverProps {
  isOpen: boolean;
  popoverRef: React.RefObject<HTMLDivElement>;
  coords: { top: number; left: number; width: number };
  searchable: boolean;
  searchInputRef: React.RefObject<HTMLInputElement>;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  searchPlaceholder: string;
  filteredOptions: ComboBoxOption[];
  value: string;
  highlightedIndex: number;
  onHighlightIndex: (index: number) => void;
  onSelect: (opt: ComboBoxOption) => void;
}

export const ComboBoxPopover: React.FC<ComboBoxPopoverProps> = ({
  isOpen,
  popoverRef,
  coords,
  searchable,
  searchInputRef,
  searchQuery,
  onSearchQueryChange,
  searchPlaceholder,
  filteredOptions,
  value,
  highlightedIndex,
  onHighlightIndex,
  onSelect,
}) => {
  const { t } = useI18n();

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={popoverRef}
      style={{ position: 'fixed', top: coords.top, left: coords.left, width: coords.width, zIndex: 99999 }}
      className="bg-surface border border-border rounded-xl shadow-2xl overflow-hidden backdrop-blur-md animate-in fade-in zoom-in-95 duration-150"
    >
      {searchable && (
        <div className="p-2 border-b border-border bg-surface-elevated/40">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              role="searchbox"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-surface border border-border rounded-lg pl-8 pr-7 py-1 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-sans"
              onClick={(e) => e.stopPropagation()}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  onSearchQueryChange('');
                  searchInputRef.current?.focus();
                }}
                className="absolute right-2 text-slate-400 hover:text-foreground"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      )}

      <ul role="listbox" tabIndex={-1} className="max-h-[175px] overflow-y-auto p-1.5 space-y-0.5 text-xs focus:outline-none custom-scrollbar">
        {filteredOptions.length === 0 ? (
          <li className="p-3 text-center text-slate-500 text-xs">{t('common.noMatchingOptions')}</li>
        ) : (
          filteredOptions.map((opt, index) => {
            const isSelected = opt.value === value;
            const isHighlighted = index === highlightedIndex;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                aria-disabled={opt.disabled}
                onClick={() => onSelect(opt)}
                onMouseEnter={() => onHighlightIndex(index)}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors ${
                  opt.disabled ? 'opacity-40 cursor-not-allowed text-slate-500' :
                  isHighlighted ? 'bg-surface-elevated text-emerald-400' : 'text-foreground hover:bg-surface-elevated'
                } ${isSelected ? 'font-semibold text-emerald-400 bg-emerald-500/10' : ''}`}
              >
                <div className="flex flex-col min-w-0 pr-2">
                  <span className="truncate">{opt.label}</span>
                  {opt.sublabel && <span className="text-[10px] text-slate-400 truncate">{opt.sublabel}</span>}
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 ml-2" />}
              </li>
            );
          })
        )}
      </ul>
    </div>,
    document.body
  );
};
