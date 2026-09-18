import React from 'react';
import { AlertTriangle, Tag, Server, MapPin, Check } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { DialogPortal } from '../common/Modal';

export interface AuditSkuCandidate {
  asset_id: string;
  item_id?: string;
  sku: string;
  item_name: string;
  asset_tag: string;
  serial_number: string;
  location_id?: string;
  location_name?: string;
}

interface AuditSkuDisambiguationModalProps {
  isOpen: boolean;
  onClose: () => void;
  serialNumber: string;
  candidates: AuditSkuCandidate[];
  onSelectCandidate: (candidate: AuditSkuCandidate) => void;
}

export const AuditSkuDisambiguationModal: React.FC<AuditSkuDisambiguationModalProps> = ({
  isOpen,
  onClose,
  serialNumber,
  candidates,
  onSelectCandidate,
}) => {
  const { t } = useI18n();

  if (!isOpen) return null;

  return (
    <DialogPortal isOpen={isOpen} onClose={onClose}>
      <div className="bg-surface border border-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-border flex items-start justify-between bg-amber-500/10">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">
                {t('audits.snAmbiguousTitle')}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {t('audits.snAmbiguousDesc', { sn: serialNumber })}
              </p>
            </div>
          </div>
        </div>

        {/* Candidate List */}
        <div className="p-4 overflow-y-auto space-y-2.5 divide-y divide-border/40">
          {candidates.map((cand) => (
            <div
              key={cand.asset_id}
              className="pt-2.5 first:pt-0 flex items-center justify-between gap-3 group"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-emerald-400">
                    {cand.sku || cand.asset_tag}
                  </span>
                  <span className="font-medium text-xs text-foreground truncate">
                    {cand.item_name}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[11px] text-slate-400 font-mono">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3 h-3 text-amber-400" />
                    <span>{cand.asset_tag}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Server className="w-3 h-3 text-slate-500" />
                    <span>SN: {cand.serial_number}</span>
                  </span>
                  {cand.location_name && (
                    <span className="flex items-center gap-1 text-slate-400">
                      <MapPin className="w-3 h-3 text-emerald-400" />
                      <span>{cand.location_name}</span>
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onSelectCandidate(cand);
                  onClose();
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-sm transition-all shrink-0 flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{t('audits.selectSkuBtn')}</span>
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 bg-surface-elevated/40 border-t border-border flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl border border-border text-xs text-slate-400 hover:text-foreground transition-colors"
          >
            {t('common.cancel')}
          </button>
        </div>
      </div>
    </DialogPortal>
  );
};
