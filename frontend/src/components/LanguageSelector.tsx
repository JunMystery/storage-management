import React, { useState, useRef, useEffect } from 'react';
import { useI18n } from '../i18n/useI18n';
import { SUPPORTED_LANGUAGES, SupportedLanguage } from '../i18n/types';
import { Globe, Check } from 'lucide-react';

interface LanguageSelectorProps {
  compact?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ compact = false }) => {
  const { language, setLanguage } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLang = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (code: SupportedLanguage) => {
    setLanguage(code);
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 rounded-lg border border-border bg-surface-light/40 hover:bg-surface-light text-slate-200 text-xs font-medium transition-colors ${
          compact ? 'p-2 justify-center' : 'px-3 py-1.5'
        }`}
        title={currentLang.name}
      >
        <span className="text-sm leading-none">{currentLang.flag}</span>
        {!compact && <span className="tracking-wide">{currentLang.nativeName}</span>}
        {!compact && <Globe className="w-3.5 h-3.5 text-slate-400 ml-1" />}
      </button>

      {isOpen && (
        <div className="absolute right-0 bottom-full mb-2 w-44 rounded-xl border border-border bg-[#0f172a] shadow-xl z-50 py-1 overflow-hidden backdrop-blur-md">
          <div className="px-3 py-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider border-b border-border/50">
            Select Language
          </div>
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = lang.code === language;
            return (
              <button
                key={lang.code}
                onClick={() => handleSelect(lang.code)}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs transition-colors ${
                  isSelected
                    ? 'bg-emerald-500/10 text-emerald-400 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base leading-none">{lang.flag}</span>
                  <span>{lang.nativeName}</span>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
