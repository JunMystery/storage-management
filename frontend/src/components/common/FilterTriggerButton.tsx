import React from 'react';
import { Filter } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

export interface FilterTriggerButtonProps {
  activeCount?: number;
  onClick: () => void;
  label?: string;
  shortcutHint?: string;
  className?: string;
}

export const FilterTriggerButton: React.FC<FilterTriggerButtonProps> = ({
  activeCount = 0,
  onClick,
  label,
  shortcutHint,
  className = '',
}) => {
  const { t } = useI18n();
  const displayLabel = label || t('common.filter');
  const isActive = activeCount > 0;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${displayLabel} (${activeCount} active)`}
      className={`group relative flex items-center gap-1.5 px-3 py-1.5 border rounded-xl text-xs font-semibold select-none transition-all duration-200 active:scale-95 ${
        isActive
          ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/25 hover:border-emerald-500/70 shadow-[0_0_12px_rgba(16,185,129,0.18)]'
          : 'bg-surface-elevated hover:bg-surface text-slate-300 hover:text-foreground border-border hover:border-emerald-500/40 hover:shadow-sm'
      } ${className}`}
    >
      <Filter
        className={`w-3.5 h-3.5 transition-transform duration-200 group-hover:rotate-12 ${
          isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-emerald-400'
        }`}
      />
      <span>{displayLabel}</span>

      {isActive ? (
        <span
          className="flex items-center justify-center min-w-[18px] h-4 px-1 bg-emerald-500 text-slate-950 font-black rounded-full text-[10px] leading-none animate-spring-pop shadow-sm shadow-emerald-500/30"
          title={t('common.activeCount', { count: activeCount })}
        >
          {activeCount}
        </span>
      ) : (
        shortcutHint && (
          <span className="hidden sm:inline-flex items-center justify-center px-1.5 py-0.5 rounded border border-border/80 text-[9px] font-mono text-slate-400 bg-surface/60 ml-0.5 leading-none">
            {shortcutHint}
          </span>
        )
      )}
    </button>
  );
};
