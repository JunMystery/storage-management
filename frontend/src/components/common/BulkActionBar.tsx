import React from 'react';
import { X, Loader2 } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

export interface BulkActionItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'danger' | 'warning' | 'default';
  disabled?: boolean;
  loading?: boolean;
}

interface BulkActionBarProps {
  selectedCount: number;
  onClear: () => void;
  actions: BulkActionItem[];
  itemLabel?: string;
  className?: string;
}

export const BulkActionBar: React.FC<BulkActionBarProps> = ({
  selectedCount,
  onClear,
  actions,
  itemLabel,
  className = '',
}) => {
  const { t } = useI18n();

  if (selectedCount === 0) return null;

  const displayLabel = itemLabel || t('common.records');

  return (
    <div className={`sticky bottom-4 z-40 w-full animate-in slide-in-from-bottom-3 duration-200 ${className}`}>
      <div className="bg-slate-900/95 border border-emerald-500/40 rounded-2xl p-3.5 shadow-2xl backdrop-blur-xl max-w-2xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Left Count & Clear */}
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-slate-200">
            {t('procurement.selectedCount', { count: String(selectedCount) })}{' '}
            <span className="text-slate-400">({displayLabel})</span>
          </span>
          <button
            type="button"
            onClick={onClear}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-1"
            title={t('common.clearSelection')}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right Actions Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {actions.map((act) => {
            const isDanger = act.variant === 'danger';
            const isPrimary = act.variant === 'primary';
            const isWarning = act.variant === 'warning';

            let btnStyle = 'bg-surface-elevated hover:bg-surface border-border text-slate-300 hover:text-white';
            if (isDanger) {
              btnStyle = 'bg-rose-600/90 hover:bg-rose-600 text-white border-transparent shadow-rose-900/30';
            } else if (isPrimary) {
              btnStyle = 'bg-emerald-600 hover:bg-emerald-500 text-white border-transparent shadow-emerald-900/30';
            } else if (isWarning) {
              btnStyle = 'bg-amber-600 hover:bg-amber-500 text-white border-transparent shadow-amber-900/30';
            }

            return (
              <button
                key={act.id}
                type="button"
                onClick={act.onClick}
                disabled={act.disabled || act.loading}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold border shadow-sm transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${btnStyle}`}
              >
                {act.loading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  act.icon
                )}
                <span>{act.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
