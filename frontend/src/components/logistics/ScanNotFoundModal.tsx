import React from 'react';
import { AlertTriangle, ScanLine, RotateCcw } from 'lucide-react';
import { Modal } from '../common/Modal';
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

  const footerContent = (
    <div className="flex items-center justify-end space-x-2 w-full">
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
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('transactions.scanNotFoundTitle')}
      subtitle={t('transactions.scanNotFoundSubtitle')}
      icon={<AlertTriangle className="w-5 h-5 text-rose-400 animate-bounce" />}
      maxWidth="md"
      cardClassName="border-2 border-rose-500/60 shadow-2xl shadow-rose-950/40"
      footer={footerContent}
    >
      <div className="space-y-4 text-xs">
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
    </Modal>
  );
};
