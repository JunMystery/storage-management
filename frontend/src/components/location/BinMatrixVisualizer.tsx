import React, { useState } from 'react';
import { Location, Asset } from '../../types';
import { Grid, Plus, Sparkles, Box, QrCode } from 'lucide-react';
import { QuickCapacityModal } from './QuickCapacityModal';
import { useI18n } from '../../i18n/useI18n';

interface BinMatrixVisualizerProps {
  bin: Location;
  allLocations: Location[];
  allAssets: Asset[];
  onSelectLocation: (loc: Location) => void;
  onSelectAsset?: (asset: Asset) => void;
  onOpenRelocate: (asset?: Asset) => void;
  onOpenPartition: () => void;
  onRefresh?: () => void;
}

export const BinMatrixVisualizer: React.FC<BinMatrixVisualizerProps> = ({
  bin,
  allLocations,
  allAssets,
  onSelectLocation,
  onSelectAsset,
  onOpenRelocate,
  onOpenPartition,
  onRefresh,
}) => {
  const { t } = useI18n();
  const [selectedCapLocation, setSelectedCapLocation] = useState<Location | null>(null);
  const [localCaps, setLocalCaps] = useState<Record<string, number>>({});

  const getCapDisplay = (loc: Location) => {
    const cap = localCaps[loc.id] !== undefined ? localCaps[loc.id] : (loc.capacity_total || 0);
    return cap === 0 ? '∞' : cap;
  };

  const slots = allLocations
    .filter((l) => l.parent_id === bin.id && l.location_type === 'bin_slot')
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

  const getAssetsAtLocation = (locId: string) => {
    return allAssets.filter((a) => a.location_id === locId);
  };

  const totalSlots = slots.length;
  const totalAssetsInBin = allAssets.filter(
    (a) => a.location_id === bin.id || slots.some((s) => s.id === a.location_id)
  ).length;

  if (totalSlots === 0) {
    return (
      <div className="bg-surface rounded-2xl border border-border p-6 flex flex-col items-center justify-center text-center space-y-4 shadow-sm">
        <div className="p-4 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Grid className="w-10 h-10" />
        </div>
        <div className="max-w-md">
          <h3 className="text-sm font-bold text-foreground">{bin.name}</h3>
          <p className="text-xs text-slate-400 mt-1">
            {t('locations.noMatchingLocations')} (Chưa có ngăn chia phân vùng ma trận nào trong khay này).
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenPartition}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-900/20 transition active:scale-95"
        >
          <Sparkles className="w-4 h-4" /> {t('locations.quickPartition')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Bin Header */}
      <div className="bg-surface border border-border rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Grid className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-sm font-bold text-foreground">{bin.name}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface-elevated text-amber-400 border border-border font-semibold">
                {bin.code || 'BIN'}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-400 font-mono mt-0.5">
              <span>{totalSlots} {t('locations.binSlots')}</span>
              <span>•</span>
              <span>{totalAssetsInBin} {t('locations.itemsCount', { count: totalAssetsInBin })}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPartition}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-elevated hover:bg-slate-700 text-slate-300 border border-border rounded-lg text-xs font-semibold transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> {t('locations.quickPartition')}
          </button>
          <button
            type="button"
            onClick={() => onOpenRelocate()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" /> {t('locations.mountDevice')}
          </button>
        </div>
      </div>

      {/* 2D Partition Matrix Tray */}
      <div className="bg-amber-950/20 border-2 border-amber-600/30 rounded-2xl p-4 shadow-xl">
        <div className="text-[11px] font-mono uppercase tracking-wider text-amber-400/80 mb-3 flex items-center justify-between">
          <span>{t('locations.binStructure')}</span>
          <span className="text-[10px] text-slate-400 font-sans">Click on any cell to select or manage items</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {slots.map((slot) => {
            const slotAssets = getAssetsAtLocation(slot.id);
            const isFull = slot.capacity_total > 0 && slotAssets.length >= slot.capacity_total;

            return (
              <div
                key={slot.id}
                onClick={() => onSelectLocation(slot)}
                className={`bg-surface hover:bg-surface-elevated border rounded-xl p-2.5 transition cursor-pointer group flex flex-col justify-between min-h-[105px] shadow-sm relative overflow-hidden ${
                  isFull ? 'border-amber-500/50' : 'border-border hover:border-amber-500/40'
                }`}
              >
                {/* Top Cell Identification */}
                <div className="flex items-start justify-between gap-1">
                  <div>
                    <span className="font-mono text-xs font-bold text-amber-400 group-hover:text-amber-300 transition block">
                      {slot.code || slot.name}
                    </span>
                    <span className="text-[10px] text-slate-400 truncate block max-w-[90px]">
                      {slot.name}
                    </span>
                  </div>
                  {(() => {
                    const cap = localCaps[slot.id] !== undefined ? localCaps[slot.id] : (slot.capacity_total || 0);
                    const isFull = cap > 0 && slotAssets.length >= cap;
                    const isNearFull = cap > 0 && slotAssets.length >= cap * 0.8 && !isFull;
                    return (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${
                          isFull
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
                            : isNearFull
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            : slotAssets.length > 0
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                            : 'bg-surface-elevated text-slate-500 border-border'
                        }`}
                      >
                        {slotAssets.length}{cap > 0 ? `/${cap}` : ''}
                      </span>
                    );
                  })()}
                </div>

                {/* Items in Slot */}
                <div className="my-2 space-y-1">
                  {slotAssets.length === 0 ? (
                    <span className="text-[10px] text-slate-500 italic block">
                      {t('locations.emptySlot')}
                    </span>
                  ) : (
                    slotAssets.slice(0, 2).map((a) => (
                      <div
                        key={a.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectAsset?.(a);
                        }}
                        className="text-[10px] bg-surface-elevated hover:bg-slate-700 px-1.5 py-0.5 rounded text-slate-300 truncate flex items-center gap-1 border border-border"
                      >
                        <Box className="w-2.5 h-2.5 text-amber-400 flex-shrink-0" />
                        <span className="truncate">{a.model_name || a.asset_tag}</span>
                      </div>
                    ))
                  )}
                  {slotAssets.length > 2 && (
                    <span className="text-[9px] text-slate-400 font-mono block">
                      +{slotAssets.length - 2} more
                    </span>
                  )}
                </div>

                {/* Bottom Barcode / Details */}
                <div className="pt-1.5 border-t border-border flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span className="flex items-center gap-1">
                    <QrCode className="w-2.5 h-2.5 text-slate-500" />
                    {slot.barcode?.slice(-4) || '—'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCapLocation(slot);
                    }}
                    className="hover:text-amber-300 underline decoration-dotted transition"
                    title={t('locations.editCap')}
                  >
                    Cap: {getCapDisplay(slot)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedCapLocation && (
        <QuickCapacityModal
          location={selectedCapLocation}
          isOpen={!!selectedCapLocation}
          onClose={() => setSelectedCapLocation(null)}
          onSuccess={(newCap) => {
            setLocalCaps((prev) => ({ ...prev, [selectedCapLocation.id]: newCap }));
            selectedCapLocation.capacity_total = newCap;
            setSelectedCapLocation(null);
            onRefresh?.();
          }}
        />
      )}
    </div>
  );
};
