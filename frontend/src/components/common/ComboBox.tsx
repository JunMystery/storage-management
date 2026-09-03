import React, { useState, useRef, useEffect, useId, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Search, X, Check } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

export interface ComboBoxOption {
  value: string;
  label: string;
  sublabel?: string;
  disabled?: boolean;
}

export interface ComboBoxProps {
  options: (ComboBoxOption | string)[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
  className?: string;
  allowClear?: boolean;
  searchable?: boolean;
  id?: string;
  name?: string;
  required?: boolean;
}

export const ComboBox: React.FC<ComboBoxProps> = ({
  options,
  value,
  onChange,
  placeholder,
  searchPlaceholder,
  disabled = false,
  size = 'md',
  icon,
  className = '',
  allowClear = false,
  searchable = true,
  id,
  name,
  required,
}) => {
  const { t } = useI18n();
  const actualPlaceholder = placeholder || t('common.selectOption');
  const actualSearchPlaceholder = searchPlaceholder || t('common.searchPlaceholder');
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const [coords, setCoords] = useState<{ top: number; left: number; width: number }>({ top: 0, left: 0, width: 200 });

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const generatedId = useId();
  const comboboxId = id || generatedId;

  const normalizedOptions: ComboBoxOption[] = useMemo(() => {
    return options.map((opt) => (typeof opt === 'string' ? { value: opt, label: opt } : opt));
  }, [options]);

  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return normalizedOptions;
    const q = searchQuery.toLowerCase();
    return normalizedOptions.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.sublabel && opt.sublabel.toLowerCase().includes(q)) ||
        opt.value.toLowerCase().includes(q)
    );
  }, [normalizedOptions, searchQuery]);

  const selectedOption = useMemo(
    () => normalizedOptions.find((opt) => opt.value === value),
    [normalizedOptions, value]
  );

  const updatePosition = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < 230 && rect.top > spaceBelow;
    const top = openUp ? Math.max(8, rect.top - 235) : rect.bottom + 4;
    const width = Math.max(160, rect.width);
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    setCoords({ top, left, width });
  }, []);

  useEffect(() => {
    if (isOpen) {
      updatePosition();
      const handleScroll = (e: Event) => {
        if (popoverRef.current && popoverRef.current.contains(e.target as Node)) return;
        updatePosition();
      };
      window.addEventListener('resize', updatePosition);
      window.addEventListener('scroll', handleScroll, true);
      const timer = setTimeout(() => {
        if (searchable) {
          searchInputRef.current?.focus();
        }
      }, 40);
      return () => {
        window.removeEventListener('resize', updatePosition);
        window.removeEventListener('scroll', handleScroll, true);
        clearTimeout(timer);
      };
    }
  }, [isOpen, updatePosition, searchable]);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current && !containerRef.current.contains(e.target as Node) &&
        popoverRef.current && !popoverRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleSelect = (opt: ComboBoxOption) => {
    if (opt.disabled) return;
    onChange(opt.value);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        updatePosition();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < filteredOptions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : filteredOptions.length - 1));
    } else if (e.key === 'Enter' && highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
      e.preventDefault();
      handleSelect(filteredOptions[highlightedIndex]);
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      setIsOpen(false);
      setSearchQuery('');
    }
  };

  const sizeClasses = size === 'sm' ? 'px-2.5 py-1.5 text-xs rounded-lg' : 'px-3 py-2 text-xs rounded-xl';

  const popover = isOpen && typeof document !== 'undefined' && createPortal(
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
              onChange={(e) => { setSearchQuery(e.target.value); setHighlightedIndex(0); }}
              placeholder={actualSearchPlaceholder}
              className="w-full bg-surface border border-border rounded-lg pl-8 pr-7 py-1 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-sans"
              onClick={(e) => e.stopPropagation()}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => { setSearchQuery(''); searchInputRef.current?.focus(); }}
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
                onClick={() => handleSelect(opt)}
                onMouseEnter={() => setHighlightedIndex(index)}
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

  return (
    <div ref={containerRef} className={`relative w-full text-left font-sans ${className}`} onKeyDown={handleKeyDown}>
      {name && <input type="hidden" name={name} value={value} required={required} />}
      <button
        type="button"
        id={comboboxId}
        role="combobox"
        aria-expanded={isOpen}
        disabled={disabled}
        onClick={() => {
          if (!disabled) {
            updatePosition();
            setIsOpen(!isOpen);
          }
        }}
        className={`w-full flex items-center justify-between gap-2 border text-foreground bg-surface border-border transition-all focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 ${
          disabled ? 'opacity-50 cursor-not-allowed bg-surface-elevated/40' : 'hover:border-slate-500'
        } ${sizeClasses}`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {icon && <span className="text-slate-400 shrink-0">{icon}</span>}
          <span className={`truncate ${selectedOption ? 'text-foreground font-medium' : 'text-slate-400'}`}>
            {selectedOption ? selectedOption.label : actualPlaceholder}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0 text-slate-400">
          {allowClear && selectedOption && !disabled && (
            <span
              role="button"
              tabIndex={0}
              aria-label={t('common.clearSelection')}
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              className="p-0.5 hover:text-foreground rounded"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180 text-emerald-400' : ''}`} />
        </div>
      </button>
      {popover}
    </div>
  );
};
