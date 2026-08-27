import React from 'react';
import { Modal } from '../common/Modal';
import { DialogSectionHeader } from '../common/DialogSectionHeader';
import { Layers, Boxes, HelpCircle, ArrowRight } from 'lucide-react';
import { TransferRow } from './DispatchTransferTable';
import { useI18n } from '../../i18n/useI18n';

interface ItemDisambiguationModalProps {
  isOpen: boolean;
  onClose: () => void;
  searchCode: string;
  candidates: TransferRow[];
  onSelectCandidate: (candidate: TransferRow) => void;
}

export const ItemDisambiguationModal: React.FC<ItemDisambiguationModalProps> = ({
  isOpen,
  onClose,
  searchCode,
  candidates,
  onSelectCandidate,
}) => {
  const { t } = useI18n();
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('inventory.title')}
      subtitle={`Code: "${searchCode}" (${candidates.length})`}
      icon={<HelpCircle className="w-5 h-5 text-amber-400" />}
      maxWidth="lg"
    >
      <div className="space-y-4 text-xs">
        <DialogSectionHeader
          title={t('transactions.destination')}
          subtitle={t('transactions.subtitle')}
        />

        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {candidates.map((cand) => (
            <div
              key={cand.id}
              onClick={() => {
                onSelectCandidate(cand);
                onClose();
              }}
              className="flex items-center justify-between p-3 bg-surface-elevated/70 hover:bg-emerald-500/10 border border-border hover:border-emerald-500/40 rounded-xl cursor-pointer transition-all duration-150 group"
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div className="p-2 rounded-lg bg-surface border border-border group-hover:border-emerald-500/30">
                  {cand.type === 'asset' ? (
                    <Layers className="w-4 h-4 text-sky-400" />
                  ) : (
                    <Boxes className="w-4 h-4 text-amber-400" />
                  )}
                </div>
                <div className="truncate">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-emerald-400">{cand.identifier}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                        cand.type === 'asset'
                          ? 'bg-sky-500/15 text-sky-400 border border-sky-500/25'
                          : 'bg-amber-500/15 text-amber-400 border border-amber-500/25'
                      }`}
                    >
                      {cand.type === 'asset' ? t('nav.assets') : t('nav.inventory')}
                    </span>
                  </div>
                  <div className="font-medium text-foreground text-xs mt-0.5 truncate">{cand.name}</div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    {t('transactions.origin')}: {cand.originLocation} • {t('inventory.onHand')}: {cand.availableStock} {cand.unit}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-surface rounded-lg border border-border group-hover:bg-emerald-500 group-hover:text-white group-hover:border-emerald-500 transition shrink-0 ml-2">
                <span className="font-bold text-xs">{t('common.confirm')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
};
