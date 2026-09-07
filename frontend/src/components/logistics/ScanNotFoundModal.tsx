import React from 'react';
import { AlertTriangle, X, ScanLine, RotateCcw } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface ScanNotFoundModalProps {
  isOpen: boolean;
  scannedCode: string;
  onClose: () => void;
}

export const ScanNotFoundModal: React.FC<ScanNotFoundModalProps> = ({
  isOpen,
  scannedCode,
  onClose,
}) => {
  const { t } = useI18n();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface border-2 border-rose-500/60 rounded-2xl w-full max-w-md shadow-2xl shadow-rose-950/40 overflow-hidden animate-modal-pop">
        {/* Header */}
        <div className="p-4 bg-rose-500/10 border-b border-rose-500/20 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <AlertTriangle className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h3 className="font-bold text-rose-300 text-sm">{t('transactions.scanNotFoundTitle')}</h3>
              <p className="text-[11px] text-slate-400">{t('transactions.scanNotFoundSubtitle')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-xs">
          <div className="p-3.5 rounded-xl bg-surface-elevated border border-border space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              {t('transactions.scannedBarcode')}
            </span>
            <div className="font-mono text-sm font-bold text-rose-400 break-all flex items-center gap-2">
              <ScanLine className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{scannedCode}</span>
            </div>
          </div>

          <p className="text-slate-300 text-xs leading-relaxed">
            {t('transactions.scanNotFoundDesc')}
          </p>
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-surface-elevated/50 border-t border-border flex items-center justify-end space-x-2">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-rose-950/40 transition active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('transactions.dismissAndRescan')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
