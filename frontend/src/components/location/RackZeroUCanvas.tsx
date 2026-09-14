import React from 'react';
import { Asset } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { Zap, Plus, Cpu, Bookmark } from 'lucide-react';

interface RackZeroUCanvasProps {
  side: 'left' | 'right';
  assets: Asset[];
  isEditMode: boolean;
  onSelectAsset: (asset: Asset) => void;
  onMountZeroU: (side: 'left' | 'right') => void;
}

export const RackZeroUCanvas: React.FC<RackZeroUCanvasProps> = ({
  side,
  assets,
  isEditMode,
  onSelectAsset,
  onMountZeroU,
}) => {
  const { t } = useI18n();
  const faceKey = side === 'left' ? 'zero_u_left' : 'zero_u_right';
  const sideAssets = assets.filter((a) => a.rack_face === faceKey);

  return (
    <div className="w-28 flex flex-col border border-border/80 rounded-xl bg-surface-elevated/30 p-2 shadow-inner">
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-border/70 text-[10px] font-mono text-slate-400 font-semibold uppercase">
        <span>{side === 'left' ? t('locations.zeroULeft') : t('locations.zeroURight')}</span>
        <Zap className="w-3 h-3 text-sky-400" />
      </div>

      <div className="flex-1 flex flex-col gap-2 min-h-[300px]">
        {sideAssets.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-2 rounded-lg border border-dashed border-border/50 text-slate-500 text-[10px]">
            <span>{t('locations.availableSlot')}</span>
          </div>
        ) : (
          sideAssets.map((asset) => {
            const isReserved = asset.status === 'reserved';
            return (
              <div
                key={asset.id}
                onClick={() => onSelectAsset(asset)}
                className={`p-2 rounded-lg border text-left cursor-pointer transition-all hover:scale-[1.02] shadow-sm ${
                  isReserved
                    ? 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                    : 'bg-surface border-border hover:border-sky-500/60 text-foreground'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-mono font-bold truncate">
                    {asset.asset_tag}
                  </span>
                  {isReserved ? (
                    <Bookmark className="w-3 h-3 text-amber-400 shrink-0" />
                  ) : (
                    <Cpu className="w-3 h-3 text-sky-400 shrink-0" />
                  )}
                </div>
                <div className="text-[9px] text-slate-400 truncate">{asset.model_name}</div>
                {asset.power_watts > 0 && (
                  <div className="text-[9px] font-mono text-sky-400 mt-1 flex items-center gap-0.5">
                    <Zap className="w-2.5 h-2.5" />
                    {asset.power_watts}W
                  </div>
                )}
              </div>
            );
          })
        )}

        {isEditMode && (
          <button
            type="button"
            onClick={() => onMountZeroU(side)}
            className="w-full py-1 px-2 rounded border border-dashed border-emerald-500/40 hover:border-emerald-500/80 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-[10px] font-semibold flex items-center justify-center gap-1 transition"
          >
            <Plus className="w-3 h-3" />
            <span>0U</span>
          </button>
        )}
      </div>
    </div>
  );
};
