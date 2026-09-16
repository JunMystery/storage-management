import React from 'react';
import { ArrowRight, CheckCircle2, Loader2, Trash2 } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';

interface PutawaySummaryFooterProps {
  totalRows: number;
  totalUnits: number;
  assignedCount: number;
  isSubmitting: boolean;
  onClearAll: () => void;
  onCommit: () => void;
}

export const PutawaySummaryFooter: React.FC<PutawaySummaryFooterProps> = ({
  totalRows,
  totalUnits,
  assignedCount,
  isSubmitting,
  onClearAll,
  onCommit,
}) => {
  const { t } = useI18n();
  const allAssigned = totalRows > 0 && assignedCount === totalRows;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-surface border border-border shadow-sm">
      {/* Metrics */}
      <div className="flex items-center gap-6 text-xs font-mono">
        <div>
          <span className="text-slate-400">{t('putaway.totalRows')}: </span>
          <span className="font-bold text-foreground">{totalRows}</span>
        </div>
        <div>
          <span className="text-slate-400">{t('putaway.totalUnits')}: </span>
          <span className="font-bold text-emerald-400">{totalUnits}</span>
        </div>
        <div>
          <span className="text-slate-400">{t('putaway.assignedStatus')}: </span>
          <span
            className={`font-bold ${
              allAssigned ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {assignedCount} / {totalRows}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onClearAll}
          disabled={totalRows === 0 || isSubmitting}
          className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-foreground hover:bg-surface-elevated border border-border disabled:opacity-40 disabled:pointer-events-none transition-colors flex items-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{t('putaway.clearAllBtn')}</span>
        </button>

        <button
          type="button"
          onClick={onCommit}
          disabled={totalRows === 0 || isSubmitting}
          className="px-5 py-2.5 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-2 shadow-lg shadow-emerald-900/20 disabled:opacity-40 disabled:pointer-events-none transition-all text-xs"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{t('common.saving')}</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>{t('putaway.executePutawayBtn')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
