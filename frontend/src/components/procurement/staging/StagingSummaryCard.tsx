import React from 'react';
import { Layers, CheckCircle2, RotateCcw, DollarSign, Package } from 'lucide-react';
import { StagedCartItem } from './StagingItemDetailModal';
import { useI18n } from '../../../i18n/useI18n';

interface StagingSummaryCardProps {
  lines: StagedCartItem[];
  onCommit: () => void;
  onClear: () => void;
  isSubmitting?: boolean;
}

export const StagingSummaryCard: React.FC<StagingSummaryCardProps> = ({
  lines,
  onCommit,
  onClear,
  isSubmitting = false,
}) => {
  const { t, formatCurrency } = useI18n();

  const totalLines = lines.length;
  const totalUnits = lines.reduce((acc, l) => acc + l.quantity, 0);
  const totalValuation = lines.reduce((acc, l) => acc + l.quantity * (l.unitPrice || 0), 0);

  return (
    <div className="bg-surface border border-border rounded-2xl p-4 shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-3 w-full md:w-auto">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-surface-elevated border border-border/60">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{t('procurement.stagedItemsCount')}</div>
            <div className="text-sm font-mono font-bold text-foreground">{totalLines}</div>
          </div>
        </div>

        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-surface-elevated border border-border/60">
          <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center shrink-0">
            <Package className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{t('procurement.totalUnits')}</div>
            <div className="text-sm font-mono font-bold text-sky-400">{totalUnits}</div>
          </div>
        </div>

        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-surface-elevated border border-border/60">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
            <DollarSign className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{t('procurement.stagedValuation')}</div>
            <div className="text-sm font-mono font-bold text-emerald-400">{formatCurrency(totalValuation)}</div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 w-full md:w-auto justify-end">
        {totalLines > 0 && (
          <button
            type="button"
            onClick={onClear}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-surface-elevated hover:bg-surface border border-border text-slate-400 hover:text-rose-400 transition-colors disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('procurement.clearStagedList')}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onCommit}
          disabled={totalLines === 0 || isSubmitting}
          className="flex items-center justify-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-lg shadow-emerald-950/20 transition-all active:scale-95"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{isSubmitting ? t('common.loading') : t('procurement.saveToStaging')}</span>
        </button>
      </div>
    </div>
  );
};
