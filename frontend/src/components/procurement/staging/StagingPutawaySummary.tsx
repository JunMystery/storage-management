import React from 'react';
import { ArrowRightLeft, CheckCircle2, AlertTriangle, Loader2, UserCheck } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';

interface StagingPutawaySummaryProps {
  totalSkus: number;
  totalUnits: number;
  assignedCount: number;
  unassignedCount: number;
  isSubmitting: boolean;
  operatorName?: string;
  onCommitTransfer: () => void;
}

export const StagingPutawaySummary: React.FC<StagingPutawaySummaryProps> = ({
  totalSkus,
  totalUnits,
  assignedCount,
  unassignedCount,
  isSubmitting,
  operatorName,
  onCommitTransfer,
}) => {
  const { t } = useI18n();
  const canSubmit = totalUnits > 0 && unassignedCount === 0 && !isSubmitting;

  return (
    <div className="bg-surface border border-border rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      {/* Metrics summary */}
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-semibold">{t('procurement.skusCount')}</span>
          <span className="text-base font-bold font-mono text-foreground">{totalSkus}</span>
        </div>

        <div className="h-6 w-px bg-border/60 hidden sm:block" />

        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-semibold">{t('procurement.totalUnits')}</span>
          <span className="text-base font-bold font-mono text-foreground">{totalUnits}</span>
        </div>

        <div className="h-6 w-px bg-border/60 hidden sm:block" />

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold text-[11px]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{assignedCount} {t('procurement.assignedOnly')}</span>
          </div>

          {unassignedCount > 0 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 font-semibold text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{unassignedCount} {t('procurement.unassignedOnly')}</span>
            </div>
          )}
        </div>

        {operatorName && (
          <>
            <div className="h-6 w-px bg-border/60 hidden md:block" />
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/20 text-primary font-medium text-[11px]">
              <UserCheck className="w-3.5 h-3.5" />
              <span>{t('procurement.operator')}: <strong className="font-semibold text-foreground">{operatorName}</strong></span>
            </div>
          </>
        )}
      </div>

      {/* Action button */}
      <div className="flex items-center gap-3">
        {unassignedCount > 0 && (
          <span className="text-[11px] text-amber-400 hidden lg:inline">
            {t('procurement.unassignedDestinationWarning')}
          </span>
        )}

        <button
          type="button"
          onClick={onCommitTransfer}
          disabled={!canSubmit}
          className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
            canSubmit
              ? 'bg-emerald-500 hover:bg-emerald-400 text-white cursor-pointer shadow-emerald-500/20'
              : 'bg-slate-700/50 text-slate-500 cursor-not-allowed border border-border'
          }`}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{t('common.processing')}</span>
            </>
          ) : (
            <>
              <ArrowRightLeft className="w-4 h-4" />
              <span>{t('procurement.executePutawayTransfer')}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
