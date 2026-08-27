import React from 'react';
import { X, ExternalLink, History, ArrowRight } from 'lucide-react';
import { useEntityDetail } from './useEntityDetail';
import { StatusBadge } from '../common/StatusBadge';
import { useI18n } from '../../i18n/useI18n';

export const TransactionQuickModal: React.FC = () => {
  const { activeTransaction, closeDetails, onNavigateToFullTransaction } = useEntityDetail();
  const { t, formatDateTime } = useI18n();

  if (!activeTransaction) return null;

  const handleOpenFull = () => {
    const id = activeTransaction.id;
    closeDetails();
    onNavigateToFullTransaction?.(id);
  };

  const shortId = activeTransaction.id.length > 8 ? activeTransaction.id.substring(0, 8) : activeTransaction.id;

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-surface border border-border rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col animate-modal-pop">
        <div className="p-4 border-b border-border flex items-center justify-between bg-surface-elevated/40">
          <div className="flex items-center space-x-2">
            <History className="w-4 h-4 text-amber-400" />
            <span className="font-mono font-bold text-white text-sm">TX-{shortId}</span>
          </div>
          <button
            onClick={closeDetails}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <StatusBadge status={activeTransaction.movement_type} size="sm" />
            <span className="font-mono font-bold text-sm">
              <span className={activeTransaction.quantity >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                {activeTransaction.quantity > 0 ? `+${activeTransaction.quantity}` : activeTransaction.quantity}
              </span>
            </span>
          </div>

          <div className="bg-surface-elevated p-3 rounded-lg border border-border space-y-2">
            <div className="text-[11px] text-slate-300 flex items-center gap-1.5 truncate">
              <span className="text-slate-400 truncate">{activeTransaction.source_name_path || t('transactions.origin')}</span>
              <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
              <span className="text-emerald-400 font-medium truncate">{activeTransaction.dest_name_path || t('transactions.destination')}</span>
            </div>
            <div className="flex justify-between border-t border-border/50 pt-2">
              <span className="text-slate-400">{t('transactions.timestamp')}:</span>
              <span className="font-mono text-slate-300">{formatDateTime(activeTransaction.timestamp)}</span>
            </div>
            <div className="flex justify-between border-t border-border/50 pt-2">
              <span className="text-slate-400">{t('transactions.operator')}:</span>
              <span className="text-slate-300">{activeTransaction.user_name || 'System'}</span>
            </div>
          </div>
        </div>

        <div className="p-3 border-t border-border bg-surface-elevated/40 flex items-center justify-between">
          <button
            onClick={closeDetails}
            className="px-3 py-1.5 text-slate-400 hover:text-white text-xs font-semibold"
          >
            {t('details.close')}
          </button>
          {onNavigateToFullTransaction && (
            <button
              onClick={handleOpenFull}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
            >
              <span>{t('transactions.viewFullHistory')}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
