import React from 'react';
import { AlertTriangle, Server, Tag, MapPin, X } from 'lucide-react';
import { Asset, Location } from '../../../types';
import { useI18n } from '../../../i18n/useI18n';
import { DialogPortal } from '../../common/Modal';

interface AssetDisambiguationModalProps {
  isOpen: boolean;
  onClose: () => void;
  serialNumber: string;
  candidates: Asset[];
  locations: Location[];
  onSelectCandidate: (asset: Asset) => void;
}

export const AssetDisambiguationModal: React.FC<AssetDisambiguationModalProps> = ({
  isOpen,
  onClose,
  serialNumber,
  candidates,
  locations,
  onSelectCandidate,
}) => {
  const { t } = useI18n();

  if (!isOpen) return null;

  const locMap = new Map<string, string>();
  locations.forEach((l) => locMap.set(l.id, l.name));

  return (
    <DialogPortal isOpen={isOpen} onClose={onClose}>
      <div className="bg-surface border border-border rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-border flex items-start justify-between bg-amber-500/10">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">
                {t('putaway.snDisambiguationTitle')}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {t('putaway.snDisambiguationDesc', { sn: serialNumber })}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-foreground hover:bg-surface-elevated transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Candidate List */}
        <div className="p-4 overflow-y-auto space-y-2.5 divide-y divide-border/40">
          {candidates.map((asset) => {
            const locName = (asset.location_id && locMap.get(asset.location_id)) || asset.location_id || 'Virtual Staging';
            return (
              <div
                key={asset.id}
                className="pt-2.5 first:pt-0 flex items-center justify-between gap-3 group"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-foreground truncate">
                      {asset.model_name || asset.device_type || 'Hardware Asset'}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-sky-500/10 text-sky-400 border border-sky-500/20">
                      {asset.manufacturer}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[11px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1">
                      <Tag className="w-3 h-3 text-amber-400" />
                      <span className="text-amber-300 font-semibold">{asset.asset_tag}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Server className="w-3 h-3 text-slate-500" />
                      <span>SN: {asset.serial_number}</span>
                    </span>
                    <span className="flex items-center gap-1 text-slate-400">
                      <MapPin className="w-3 h-3 text-emerald-400" />
                      <span>{locName}</span>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectCandidate(asset)}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-all shrink-0"
                >
                  {t('putaway.selectAssetBtn')}
                </button>
              </div>
            );
          })}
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
