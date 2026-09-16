import React, { useState } from 'react';
import { Location, Asset } from '../../types';
import { Layers, Plus, Sparkles, Box, ArrowRight } from 'lucide-react';
import { QuickCapacityModal } from './QuickCapacityModal';
import { useI18n } from '../../i18n/useI18n';

interface ShelfTierVisualizerProps {
  shelf: Location;
  allLocations: Location[];
  allAssets: Asset[];
  onSelectLocation: (loc: Location) => void;
  onSelectAsset?: (asset: Asset) => void;
  onOpenRelocate: (asset?: Asset) => void;
  onOpenPartition: () => void;
  onRefresh?: () => void;
}

export const ShelfTierVisualizer: React.FC<ShelfTierVisualizerProps> = ({
  shelf,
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

  // Find tiers belonging to this shelf (or this location if it's already a tier)
  const tiers = allLocations
    .filter((l) => l.parent_id === shelf.id && l.location_type === 'shelf_tier')
    .sort((a, b) => (b.sort_order || 0) - (a.sort_order || 0)); // Top tier first

  const getTierCompartments = (tierId: string) => {
    return allLocations
      .filter((l) => l.parent_id === tierId && l.location_type === 'compartment')
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  };

  const getAssetsAtLocation = (locId: string) => {
    return allAssets.filter((a) => a.location_id === locId);
  };

  const totalTiers = tiers.length;
  const totalCompartments = tiers.reduce((acc, tier) => acc + getTierCompartments(tier.id).length, 0);
  const totalAssetsOnShelf = allAssets.filter((a) => a.location_id === shelf.id || tiers.some((t) => t.id === a.location_id)).length;

  if (totalTiers === 0) {
    return (
      <div className="bg-surface rounded-2xl border border-border p-6 flex flex-col items-center justify-center text-center space-y-4 shadow-sm">
        <div className="p-4 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
          <Layers className="w-10 h-10" />
        </div>
        <div className="max-w-md">
          <h3 className="text-sm font-bold text-foreground">{shelf.name}</h3>
          <p className="text-xs text-slate-400 mt-1">
            {t('locations.noMatchingLocations')} (Chưa có phân tầng & khoang lưu trữ nào được cấu hình cho kệ này).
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
      {/* Shelf Header */}
      <div className="bg-surface border border-border rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-sm font-bold text-foreground">{shelf.name}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface-elevated text-purple-400 border border-border font-semibold">
                {shelf.code || 'SHELF'}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-400 font-mono mt-0.5">
              <span>{totalTiers} {t('locations.shelfTiers')}</span>
              <span>•</span>
              <span>{totalCompartments} {t('locations.compartments')}</span>
              <span>•</span>
              <span>{totalAssetsOnShelf} {t('locations.itemsCount', { count: totalAssetsOnShelf })}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPartition}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-elevated hover:bg-slate-700 text-slate-300 border border-border rounded-lg text-xs font-semibold transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" /> {t('locations.quickPartition')}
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

      {/* 2D Cross-Section Shelf Structure */}
      <div className="relative bg-slate-950/80 border-2 border-slate-700 rounded-2xl p-4 shadow-2xl space-y-4">
        {/* Top Shelf Frame Bar */}
        <div className="h-3 bg-gradient-to-r from-slate-700 via-slate-600 to-slate-700 rounded-t-lg border-b border-slate-600 shadow-inner" />

        {/* Tiers List */}
        <div className="space-y-4">
          {tiers.map((tier) => {
            const compartments = getTierCompartments(tier.id);
            const tierAssets = getAssetsAtLocation(tier.id);

            return (
              <div key={tier.id} className="space-y-1.5">
                {/* Tier Beam Header */}
                <div className="flex items-center justify-between px-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-300">{tier.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-elevated text-slate-400 border border-border">
                      {tier.code}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectLocation(tier)}
                    className="text-[11px] text-purple-400 hover:text-purple-300 flex items-center gap-1 font-mono transition"
                  >
                    Details <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {/* Compartments Grid */}
                {compartments.length > 0 ? (
                  <div
                    className="grid gap-2"
                    style={{ gridTemplateColumns: `repeat(${compartments.length}, minmax(0, 1fr))` }}
                  >
                    {compartments.map((comp) => {
                      const compAssets = getAssetsAtLocation(comp.id);
                      const cap = localCaps[comp.id] !== undefined ? localCaps[comp.id] : (comp.capacity_total || 0);
                      const isFull = cap > 0 && compAssets.length >= cap;
                      const isNearFull = cap > 0 && compAssets.length >= cap * 0.8 && !isFull;
                      return (
                        <div
                          key={comp.id}
                          onClick={() => onSelectLocation(comp)}
                          className={`bg-surface/90 hover:bg-surface-elevated border rounded-xl p-2.5 transition cursor-pointer group flex flex-col justify-between min-h-[90px] shadow-sm ${
                            isFull
                              ? 'border-rose-500/50 hover:border-rose-400'
                              : 'border-slate-700 hover:border-purple-500/50'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <div>
                              <span className="text-xs font-semibold text-foreground group-hover:text-purple-400 block transition truncate">
                                {comp.name}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono block">
                                {comp.code}
                              </span>
                            </div>
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${
                              isFull
                                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
                                : isNearFull
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                : 'bg-purple-500/10 text-purple-400 border-purple-500/30'
                            }`}>
                              {compAssets.length}{cap > 0 ? `/${cap}` : ''}
                            </span>
                          </div>

                          {/* Items preview pills */}
                          <div className="my-1.5 space-y-1 max-h-12 overflow-hidden">
                            {compAssets.slice(0, 2).map((a) => (
                              <div
                                key={a.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectAsset?.(a);
                                }}
                                className="text-[10px] bg-surface-elevated px-1.5 py-0.5 rounded text-slate-300 truncate hover:text-white flex items-center gap-1 border border-border"
                              >
                                <Box className="w-2.5 h-2.5 text-emerald-400 flex-shrink-0" />
                                <span className="truncate">{a.model_name || a.asset_tag}</span>
                              </div>
                            ))}
                            {compAssets.length > 2 && (
                              <span className="text-[9px] text-slate-500 font-mono block">
                                +{compAssets.length - 2} more
                              </span>
                            )}
                          </div>

                          <div className="pt-1 border-t border-border/50 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedCapLocation(comp);
                              }}
                              className="hover:text-emerald-400 underline decoration-dotted transition"
                              title={t('locations.editCap')}
                            >
                              Cap: {getCapDisplay(comp)}
                            </button>
                            <span className="group-hover:text-purple-300 transition text-[9px] font-sans">
                              Select &rarr;
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* Tier without child compartments */
                  <div
                    onClick={() => onSelectLocation(tier)}
                    className="bg-surface/80 hover:bg-surface-elevated border border-slate-700 hover:border-purple-500/40 rounded-xl p-3 text-center cursor-pointer transition flex items-center justify-between"
                  >
                    <span className="text-xs text-slate-300 font-medium">
                      Direct Tier Storage ({tierAssets.length} items)
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCapLocation(tier);
                      }}
                      className="text-[10px] text-purple-400 hover:text-purple-300 font-mono underline decoration-dotted"
                      title={t('locations.editCap')}
                    >
                      Cap: {getCapDisplay(tier)}
                    </button>
                  </div>
                )}

                {/* Horizontal Shelf Beam Bar */}
                <div className="h-2 bg-gradient-to-r from-slate-700 via-slate-600 to-slate-700 rounded-sm border-t border-slate-500/40 shadow" />
              </div>
            );
          })}
        </div>

        {/* Bottom Shelf Frame Feet */}
        <div className="flex justify-between px-6 pt-2">
          <div className="w-6 h-3 bg-slate-700 rounded-b" />
          <div className="w-6 h-3 bg-slate-700 rounded-b" />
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
