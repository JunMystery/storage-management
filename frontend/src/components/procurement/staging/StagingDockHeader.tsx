import React from 'react';
import { ArrowLeft, Inbox, RefreshCw } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';

interface StagingDockHeaderProps {
  isLoading: boolean;
  onRefresh: () => void;
  onBack: () => void;
}

export const StagingDockHeader: React.FC<StagingDockHeaderProps> = ({
  isLoading,
  onRefresh,
  onBack,
}) => {
  const { t } = useI18n();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-2xl p-4 shadow-md backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-2 rounded-xl bg-surface-elevated border border-border text-slate-400 hover:text-foreground hover:bg-surface transition-colors"
          title={t('procurement.backToProcurement')}
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Inbox className="w-5 h-5 text-emerald-400" />
            <span>{t('procurement.stagingPutawayTitle')}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">{t('procurement.stagingPutawaySubtitle')}</p>
        </div>
      </div>

      <button
        onClick={onRefresh}
        disabled={isLoading}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-surface-elevated hover:bg-surface border border-border text-slate-300 hover:text-foreground transition-colors self-start sm:self-auto"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
        <span>{t('common.refresh')}</span>
      </button>
    </div>
  );
};
