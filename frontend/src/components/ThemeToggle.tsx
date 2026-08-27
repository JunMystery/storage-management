import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useI18n } from '../i18n/useI18n';
import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  compact?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ compact = false }) => {
  const { theme, toggleTheme } = useTheme();
  const { t } = useI18n();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`flex items-center justify-center rounded-xl border border-border bg-surface-elevated/60 hover:bg-surface-elevated text-slate-200 text-xs font-semibold transition active:scale-95 shadow-sm ${
        compact ? 'p-2' : 'p-2'
      }`}
      title={isDark ? t('common.switchToLight') : t('common.switchToDark')}
      aria-label={t('common.toggleTheme')}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-amber-400 transition-transform duration-200 hover:rotate-45" />
      ) : (
        <Moon className="w-4 h-4 text-indigo-400 transition-transform duration-200 hover:-rotate-12" />
      )}
    </button>
  );
};
