import React from 'react';
import { ArrowRightLeft, CheckCircle2, RefreshCw, Volume2, VolumeX, Trash2 } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface DispatchTransferHeaderProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  stagedCount: number;
  selectedCount: number;
  isSubmitting: boolean;
  onClearStaged: () => void;
  onExecuteTransfer: () => void;
}

export const DispatchTransferHeader: React.FC<DispatchTransferHeaderProps> = ({
  soundEnabled,
  onToggleSound,
  stagedCount,
  selectedCount,
  isSubmitting,
  onClearStaged,
  onExecuteTransfer,
}) => {
  const { t } = useI18n();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-2xl p-4 shadow-lg">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
          <ArrowRightLeft className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-base font-bold text-foreground">{t('transactions.relocationCenter')}</h1>
          <p className="text-xs text-slate-400">{t('transactions.relocationSubtitle')}</p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleSound}
          className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${
            soundEnabled
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-surface-elevated border-border text-slate-500'
          }`}
          title={soundEnabled ? t('transactions.soundAlertEnabled') : t('transactions.soundAlertDisabled')}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {stagedCount > 0 && (
          <button
            type="button"
            onClick={onClearStaged}
            className="p-2 rounded-xl border border-border bg-surface-elevated text-slate-400 hover:text-rose-400 hover:border-rose-500/30 transition text-xs flex items-center gap-1"
            title={t('transactions.clearStaged')}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}

        <button
          onClick={onExecuteTransfer}
          disabled={selectedCount === 0 || isSubmitting}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-900/30 transition active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
          <span>
            {t('transactions.commitRelocation')} ({selectedCount})
          </span>
        </button>
      </div>
    </div>
  );
};
