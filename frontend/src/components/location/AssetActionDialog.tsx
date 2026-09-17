import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Layers, ArrowRightLeft, Info, Copy, Check, Hash } from 'lucide-react';
import { Asset } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { getAssetStatusConfig } from '../../utils/assetStatusStyle';

interface AssetActionDialogProps {
  isOpen: boolean;
  asset: Asset | null;
  onClose: () => void;
  onSelectAsset: (asset: Asset) => void;
  onOpenMount?: (asset: Asset) => void;
  onOpenRelocate?: (asset: Asset) => void;
}

export const AssetActionDialog: React.FC<AssetActionDialogProps> = ({
  isOpen,
  asset,
  onClose,
  onSelectAsset,
  onOpenMount,
  onOpenRelocate,
}) => {
  const { t } = useI18n();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen || !asset || typeof document === 'undefined') return null;

  const statusConfig = getAssetStatusConfig(asset.status, t);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // ignore
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-surface border border-border rounded-2xl p-5 max-w-md w-full mx-4 shadow-2xl space-y-4 animate-modal-pop">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border/60 pb-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${statusConfig.dotColor} shadow-sm animate-pulse`}
                title={`${t('common.status')}: ${statusConfig.label}`}
              />
              <span className={`font-mono font-bold text-base ${statusConfig.textColor}`}>
                {asset.asset_tag}
              </span>
              <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${statusConfig.badgeBg} ${statusConfig.textColor} border ${statusConfig.badgeBorder}`}>
                {statusConfig.label}
              </span>
            </div>
            <div className="text-xs text-foreground font-semibold">
              {asset.manufacturer ? `${asset.manufacturer} ` : ''}{asset.model_name}
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono">
              <span>SN: <strong className="text-slate-300">{asset.serial_number}</strong></span>
              <span>•</span>
              <span className="capitalize">{asset.category_path || asset.device_type} ({asset.form_factor_u}U)</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Buttons Grid */}
        <div className="grid grid-cols-1 gap-2 pt-1">
          <button
            onClick={() => {
              onClose();
              onSelectAsset(asset);
            }}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-surface-elevated hover:bg-slate-700/80 border border-border text-slate-200 hover:text-white text-xs font-semibold transition text-left group"
          >
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500/20">
              <Info className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold">{t('assets.inspect') || 'View Asset Profile'}</div>
              <div className="text-[11px] text-slate-400 font-normal">View specifications, IP addresses, and allocation history</div>
            </div>
          </button>

          {onOpenMount && (
            <button
              onClick={() => {
                onClose();
                onOpenMount(asset);
              }}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-surface-elevated hover:bg-slate-700/80 border border-border text-slate-200 hover:text-white text-xs font-semibold transition text-left group"
            >
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500/20">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold">{t('locations.mountDevice') || 'Mount to Rack'}</div>
                <div className="text-[11px] text-slate-400 font-normal">Allocate RU slot in target rack elevation</div>
              </div>
            </button>
          )}

          {onOpenRelocate && (
            <button
              onClick={() => {
                onClose();
                onOpenRelocate(asset);
              }}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-surface-elevated hover:bg-slate-700/80 border border-border text-slate-200 hover:text-white text-xs font-semibold transition text-left group"
            >
              <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 group-hover:bg-sky-500/20">
                <ArrowRightLeft className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold">{t('assets.relocate') || 'Move / Relocate'}</div>
                <div className="text-[11px] text-slate-400 font-normal">Transfer to another room, shelf tier, or cage</div>
              </div>
            </button>
          )}

          {/* Quick Copy Shortcuts */}
          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-border/40">
            <button
              onClick={() => handleCopy('tag', asset.asset_tag)}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-surface-elevated hover:bg-slate-700 text-slate-300 text-[11px] font-mono transition"
            >
              {copiedKey === 'tag' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copiedKey === 'tag' ? (t('assets.copied') || 'Copied') : (t('assets.copyTag') || 'Copy Tag')}</span>
            </button>
            <button
              onClick={() => handleCopy('sn', asset.serial_number)}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-surface-elevated hover:bg-slate-700 text-slate-300 text-[11px] font-mono transition"
            >
              {copiedKey === 'sn' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Hash className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copiedKey === 'sn' ? (t('assets.copied') || 'Copied') : (t('assets.copySerial') || 'Copy SN')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
