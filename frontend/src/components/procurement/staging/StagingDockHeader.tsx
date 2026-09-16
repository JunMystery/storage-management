import React from 'react';
import { ArrowLeft, Inbox, RefreshCw } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';

interface StagingDockHeaderProps {
  isLoading: boolean;
  onRefresh: () => void;
  onBack: () => void;
  draftCount?: number;
  onDiscardDraft?: () => void;
}

export const StagingDockHeader: React.FC<StagingDockHeaderProps> = ({
  isLoading,
  onRefresh,
  onBack,
  draftCount = 0,
  onDiscardDraft,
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
            <span>{t('putaway.dockTitle')}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">{t('putaway.dockSubtitle')}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 self-start sm:self-auto">
        {draftCount > 0 && (
          <>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
              <span>{t('putaway.draftAutoSaved', { count: draftCount })}</span>
            </div>
            {onDiscardDraft && (
              <button
                type="button"
                onClick={onDiscardDraft}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 transition-colors"
              >
                {t('putaway.discardDraftBtn')}
              </button>
            )}
          </>
        )}

        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-surface-elevated hover:bg-surface border border-border text-slate-300 hover:text-foreground transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>{t('common.refresh')}</span>
        </button>
      </div>
    </div>
  );
};
