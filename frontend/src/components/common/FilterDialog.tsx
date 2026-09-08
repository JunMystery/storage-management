import React from 'react';
import { Filter, RotateCcw, Check, X, Sparkles } from 'lucide-react';
import { Modal } from './Modal';
import { useI18n } from '../../i18n/useI18n';

export interface FilterChipItem {
  id: string;
  label: string;
  onRemove: () => void;
}

export interface FilterDialogProps {
  isOpen: boolean;
  title?: string;
  activeCount?: number;
  activeChips?: FilterChipItem[];
  matchCount?: number;
  totalCount?: number;
  onClose: () => void;
  onReset: () => void;
  children: React.ReactNode;
}

export const FilterDialog: React.FC<FilterDialogProps> = ({
  isOpen,
  title,
  activeCount = 0,
  activeChips,
  matchCount,
  totalCount,
  onClose,
  onReset,
  children,
}) => {
  const { t } = useI18n();
  const displayTitle = title || t('common.filterRecords');
  const count = activeChips ? activeChips.length : activeCount;

  const footerContent = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onReset}
          className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-rose-400 transition font-medium px-2 py-1 rounded-lg hover:bg-surface-elevated active:scale-95"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t('common.resetAll')}</span>
        </button>

        {typeof matchCount === 'number' && (
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface border border-border text-[11px] text-slate-400 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-emerald-400">{matchCount}</span>
            {typeof totalCount === 'number' && (
              <span>/ {totalCount}</span>
            )}
            <span>{t('common.records')}</span>
          </div>
        )}
      </div>

      <div className="flex items-center space-x-2">
        <button
          type="button"
          onClick={onClose}
          className="px-3.5 py-1.5 bg-surface-elevated hover:bg-surface text-slate-300 hover:text-foreground border border-border rounded-xl text-xs font-semibold transition active:scale-95"
        >
          {t('common.cancel')}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="flex items-center space-x-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-900/30 transition active:scale-95"
        >
          <Check className="w-3.5 h-3.5" />
          <span>{t('common.applyFilters')}</span>
        </button>
      </div>
    </div>
  );

  const titleNode = (
    <div className="flex items-center space-x-2">
      <span className="font-bold">{displayTitle}</span>
      {count > 0 && (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 animate-spring-pop">
          {t('common.activeCount', { count })}
        </span>
      )}
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={titleNode}
      icon={<Filter className="w-4 h-4" />}
      maxWidth="lg"
      footer={footerContent}
    >
      <div className="space-y-4 text-xs">
        {/* Active Filter Chips Bar */}
        {activeChips && activeChips.length > 0 && (
          <div className="p-2.5 rounded-xl bg-surface-elevated/60 border border-border/80 flex flex-wrap items-center gap-1.5 animate-fade-in">
            <span className="text-[11px] font-semibold text-slate-400 mr-1 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              <span>{t('common.activeFilters')}:</span>
            </span>
            {activeChips.map((chip) => (
              <span
                key={chip.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-medium animate-spring-pop"
              >
                <span>{chip.label}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    chip.onRemove();
                  }}
                  title={t('common.clearFilter')}
                  className="p-0.5 rounded hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 transition"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {children}
      </div>
    </Modal>
  );
};
