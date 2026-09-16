import React from 'react';
import { Asset } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { RackChassisCard } from './RackChassisCard';
import { Plus, Check } from 'lucide-react';

interface RackFaceCanvasProps {
  face: 'front' | 'rear';
  totalU: number;
  uSlots: number[];
  assets: Asset[];
  filteredAssetIds: Set<string> | null;
  quickShiftAsset: Asset | null;
  isEditMode: boolean;
  isShifting: boolean;
  onSelectAsset: (asset: Asset) => void;
  onQuickShiftToggle: (asset: Asset) => void;
  onOpenShiftModal?: (asset: Asset) => void;
  onQuickSlotMove: (u: number, face: 'front' | 'rear') => void;
  onMountSlot?: (uSlot: number) => void;
}

export const RackFaceCanvas: React.FC<RackFaceCanvasProps> = ({
  face,
  totalU,
  uSlots,
  assets,
  filteredAssetIds,
  quickShiftAsset,
  isEditMode,
  isShifting,
  onSelectAsset,
  onQuickShiftToggle,
  onOpenShiftModal,
  onQuickSlotMove,
  onMountSlot,
}) => {
  const { t } = useI18n();

  const isSlotCovered = (u: number): boolean => {
    return assets.some(
      (a) =>
        a.rack_unit_start !== undefined &&
        a.rack_unit_start < u &&
        a.rack_unit_start + (a.rack_unit_height || 1) > u &&
        (a.rack_face === face || a.rack_face === 'both')
    );
  };

  const getAssetStartingAt = (u: number): Asset | undefined => {
    return assets.find(
      (a) =>
        a.rack_unit_start === u &&
        (a.rack_face === face || a.rack_face === 'both')
    );
  };

  return (
    <div className="flex-1 min-w-[280px]">
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-border/70 text-xs font-mono text-slate-400">
        <span className="uppercase font-semibold">
          {face === 'front' ? t('locations.frontFace') : t('locations.rearFace')}
        </span>
        <span>{totalU}U Total</span>
      </div>

      <div className="border border-border rounded-xl bg-surface-elevated/40 p-2 shadow-inner space-y-1">
        {uSlots.map((u) => {
          if (isSlotCovered(u)) return null;
          const asset = getAssetStartingAt(u);

          if (asset) {
            const isDimmed = filteredAssetIds !== null && !filteredAssetIds.has(asset.id);
            const isQuickSource = quickShiftAsset?.id === asset.id;

            return (
              <RackChassisCard
                key={u}
                asset={asset}
                uSlot={u}
                isDimmed={isDimmed}
                isQuickShiftSource={isQuickSource}
                onSelectAsset={onSelectAsset}
                onStartQuickShift={onQuickShiftToggle}
                onOpenShiftModal={onOpenShiftModal}
              />
            );
          }

          // Empty Slot
          const canFitQuick =
            quickShiftAsset &&
            u + (quickShiftAsset.rack_unit_height || 1) - 1 <= totalU;

          return (
            <div
              key={u}
              onClick={() => {
                if (quickShiftAsset && canFitQuick) {
                  onQuickSlotMove(u, face);
                } else if (onMountSlot && isEditMode) {
                  onMountSlot(u);
                }
              }}
              className={`h-9 flex items-center justify-between px-3 rounded-lg border border-dashed transition-all group ${
                quickShiftAsset && canFitQuick
                  ? 'border-cyan-500/70 bg-cyan-500/10 hover:bg-cyan-500/20 cursor-pointer shadow-sm'
                  : isEditMode
                  ? 'border-border/80 bg-surface/30 hover:border-emerald-500/60 hover:bg-emerald-500/10 cursor-pointer'
                  : 'border-border/50 bg-surface/20 text-slate-500'
              }`}
            >
              <span className="font-mono text-xs font-semibold w-8 text-slate-400">U{u}</span>
              <div className="flex items-center space-x-2">
                {quickShiftAsset && canFitQuick ? (
                  <button
                    type="button"
                    disabled={isShifting}
                    className="px-2 py-0.5 bg-cyan-500 hover:bg-cyan-400 text-white rounded text-[10px] font-bold shadow transition flex items-center gap-1"
                  >
                    <Check className="w-3 h-3" />
                    {t('locations.moveHere')} (U{u})
                  </button>
                ) : (
                  <>
                    <span className="text-[10px] tracking-wider uppercase text-slate-400 group-hover:text-foreground">
                      {t('locations.availableSlot')}
                    </span>
                    {onMountSlot && isEditMode && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMountSlot(u);
                        }}
                        className="opacity-0 group-hover:opacity-100 px-2 py-0.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 rounded text-[10px] font-semibold transition"
                      >
                        <Plus className="w-3 h-3 inline mr-0.5" />
                        {t('locations.mountHere')}
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
