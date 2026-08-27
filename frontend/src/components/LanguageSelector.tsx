import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '../i18n/useI18n';
import { SUPPORTED_LANGUAGES, SupportedLanguage } from '../i18n/types';
import { Check, Search } from 'lucide-react';

interface LanguageSelectorProps {
  compact?: boolean;
}

const ISO_LANGUAGE_BADGES: Record<SupportedLanguage, { code: string; color: string }> = {
  en: { code: 'EN', color: 'bg-sky-500/20 text-sky-400 border-sky-500/40' },
  vi: { code: 'VI', color: 'bg-rose-500/20 text-rose-400 border-rose-500/40' },
  ja: { code: 'JA', color: 'bg-red-500/20 text-red-400 border-red-500/40' },
  'zh-CN': { code: 'ZH', color: 'bg-amber-500/20 text-amber-400 border-amber-500/40' },
  'zh-TW': { code: 'TW', color: 'bg-amber-500/20 text-amber-400 border-amber-500/40' },
  fr: { code: 'FR', color: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40' },
  de: { code: 'DE', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40' },
  es: { code: 'ES', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' },
};

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ compact = false }) => {
  const { language, setLanguage } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const currentLang = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];
  const currentBadge = ISO_LANGUAGE_BADGES[language] || { code: language.slice(0, 2).toUpperCase(), color: 'bg-slate-500/20 text-slate-400 border-slate-500/40' };

  const filteredLanguages = useMemo(() => {
    if (!searchQuery.trim()) return SUPPORTED_LANGUAGES;
    const q = searchQuery.toLowerCase();
    return SUPPORTED_LANGUAGES.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        l.nativeLabel.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const toggleDropdown = () => {
    if (!isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const popoverWidth = 240;
      const popoverHeight = 280;
      const spaceBelow = window.innerHeight - rect.bottom;
      const shouldFlip = spaceBelow < popoverHeight && rect.top > spaceBelow;

      setCoords({
        top: shouldFlip ? rect.top - popoverHeight - 6 : rect.bottom + 6,
        left: Math.max(8, Math.min(rect.right - popoverWidth, window.innerWidth - popoverWidth - 8)),
      });
      setSearchQuery('');
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current && !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current && !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleScroll = (event: Event) => {
      if (dropdownRef.current && dropdownRef.current.contains(event.target as Node)) {
        return;
      }
      setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleScroll);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleScroll);
    };
  }, [isOpen]);

  const handleSelect = (code: SupportedLanguage) => {
    setLanguage(code);
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left">
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleDropdown}
        className={`flex items-center gap-1.5 rounded-xl border border-border bg-surface-elevated/60 hover:bg-surface-elevated text-foreground text-xs font-semibold transition active:scale-95 shadow-sm ${
          compact ? 'p-2 justify-center' : 'px-2.5 py-1.5 w-28 max-w-[112px]'
        }`}
        title={currentLang.label}
      >
        <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border shrink-0 ${currentBadge.color}`}>
          {currentBadge.code}
        </span>
        {!compact && (
          <span className="truncate text-xs font-medium">{currentLang.nativeLabel}</span>
        )}
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={dropdownRef}
            style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
            className="fixed z-[99999] w-60 rounded-2xl border border-border bg-surface shadow-2xl backdrop-blur-xl py-2 overflow-hidden text-xs divide-y divide-border animate-in fade-in zoom-in-95 duration-150 select-none"
          >
            {/* Search header */}
            <div className="px-2.5 pb-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search language..."
                  className="w-full bg-surface-elevated border border-border rounded-xl pl-8 pr-3 py-1.5 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>
            </div>

            {/* Language items list */}
            <div className="max-h-56 overflow-y-auto p-1.5 space-y-0.5 custom-scrollbar">
              {filteredLanguages.length === 0 ? (
                <div className="py-6 text-center text-slate-400 text-xs">No language matched</div>
              ) : (
                filteredLanguages.map((lang) => {
                  const isSelected = lang.code === language;
                  const badge = ISO_LANGUAGE_BADGES[lang.code] || { code: lang.code.slice(0, 2).toUpperCase(), color: 'bg-slate-500/20 text-slate-400 border-slate-500/40' };

                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleSelect(lang.code)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition ${
                        isSelected
                          ? 'bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30'
                          : 'text-foreground hover:bg-surface-elevated'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border shrink-0 ${badge.color}`}>
                          {badge.code}
                        </span>
                        <div className="flex flex-col items-start truncate">
                          <span className="truncate">{lang.nativeLabel}</span>
                          <span className="text-[10px] text-slate-400">{lang.label}</span>
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
