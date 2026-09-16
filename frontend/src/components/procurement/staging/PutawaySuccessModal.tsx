import React from 'react';
import { CheckCircle2, Copy } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';
import { DialogPortal } from '../../common/Modal';

interface PutawaySuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactionId: string;
  totalUnits: number;
  totalRows: number;
}

export const PutawaySuccessModal: React.FC<PutawaySuccessModalProps> = ({
  isOpen,
  onClose,
  transactionId,
  totalUnits,
  totalRows,
}) => {
  const { t } = useI18n();

  if (!isOpen) return null;

  const copyCode = () => {
    if (transactionId) {
      navigator.clipboard?.writeText(transactionId);
    }
  };

  return (
    <DialogPortal isOpen={isOpen} onClose={onClose}>
      <div className="bg-surface border border-emerald-500/30 rounded-2xl w-full max-w-md shadow-2xl p-6 text-center space-y-4 animate-in zoom-in-95 duration-150">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div>
          <h3 className="text-base font-bold text-foreground">
            {t('putaway.putawaySuccessTitle')}
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            {t('putaway.putawaySuccessDesc')}
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-surface-elevated border border-border space-y-2 text-left text-xs font-mono">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">{t('putaway.transactionIdLabel')}:</span>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-emerald-400">{transactionId}</span>
              <button
                type="button"
                onClick={copyCode}
                className="p-1 hover:bg-surface rounded text-slate-400 hover:text-foreground transition-colors"
                title="Copy"
              >
                <Copy className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-400">{t('putaway.relocatedUnitsLabel')}:</span>
            <span className="font-bold text-foreground">
              {totalUnits} ({totalRows} lines)
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-400">{t('common.status')}:</span>
            <span className="text-emerald-400 font-bold uppercase">
              {t('putaway.statusCompleted')}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all text-xs shadow-md"
        >
          {t('putaway.startNewSessionBtn')}
        </button>
      </div>
    </DialogPortal>
  );
};
