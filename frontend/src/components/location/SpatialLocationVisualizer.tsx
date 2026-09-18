import React from 'react';
import { Location, Asset } from '../../types';
import { Server, Layers, MapPin, Plus, ArrowRight, ShieldCheck } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface SpatialLocationVisualizerProps {
  location: Location;
  childLocations: Location[];
  locationAssets?: Asset[];
  allAssets: Asset[];
  onSelectLocation: (loc: Location) => void;
  onSelectAsset?: (asset: Asset) => void;
  onOpenRelocate: () => void;
  onOpenMount: (rack: Location) => void;
}

export const SpatialLocationVisualizer: React.FC<SpatialLocationVisualizerProps> = ({
  location,
  childLocations,
  allAssets,
  onSelectLocation,
  onOpenRelocate,
  onOpenMount,
}) => {
  const { t } = useI18n();
  const childRacks = childLocations.filter((l) => l.location_type === 'rack');
  const childShelves = childLocations.filter((l) => l.location_type === 'shelf' || l.location_type === 'bin');
  const childRooms = childLocations.filter((l) => l.location_type === 'room' || l.location_type === 'cage' || l.location_type === 'facility');

  const getRackOccupiedU = (rackId: string) => {
    return allAssets
      .filter((a) => a.location_id === rackId && a.rack_unit_height)
      .reduce((sum, a) => sum + (a.rack_unit_height || 1), 0);
  };

  const getSubLocationAssetCount = (locId: string) => {
    return allAssets.filter((a) => a.location_id === locId).length;
  };

  return (
    <div className="space-y-4">
      {/* Top Spatial Summary Banner */}
      <div className="bg-surface border border-border rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-sm font-bold text-foreground tracking-wide">{location.name}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full uppercase font-mono font-semibold bg-surface-elevated text-sky-400 border border-border">
                {location.location_type}
              </span>
            </div>
            <span className="text-xs text-slate-400 font-mono">{location.name_path || location.name}</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onOpenRelocate}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> {t('locations.placeAssetsHere')}
          </button>
        </div>
      </div>

      {/* 1. Child Racks Elevation Matrix */}
      {childRacks.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-emerald-400" /> {t('locations.containmentRacks', { count: childRacks.length })}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {childRacks.map((rack) => {
              const totalU = rack.capacity_total || 42;
              const usedU = getRackOccupiedU(rack.id);
              const pct = Math.min(100, Math.round((usedU / totalU) * 100));

              return (
                <div
                  key={rack.id}
                  onClick={() => onSelectLocation(rack)}
                  className="bg-surface hover:bg-surface-elevated border border-border hover:border-emerald-500/40 rounded-xl p-3.5 shadow transition cursor-pointer group flex flex-col justify-between space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-foreground text-xs group-hover:text-emerald-400 block transition">
                        {rack.name}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {rack.code || t('locations.standardRackU', { u: totalU })}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-bold text-emerald-400">{pct}%</span>
                  </div>

                  {/* 2D Mini Rack Bar */}
                  <div className="space-y-1">
                    <div className="w-full bg-surface-elevated rounded-full h-2 overflow-hidden border border-border">
                      <div
                        className="bg-gradient-to-r from-emerald-500 to-sky-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                      <span>{t('locations.usedU', { u: usedU })}</span>
                      <span>{t('locations.freeUText', { u: Math.max(0, totalU - usedU) })}</span>
                    </div>
                  </div>

                  <div className="pt-1.5 border-t border-border flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 group-hover:text-foreground flex items-center gap-1 font-medium">
                      {t('locations.openRackElevation')} <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenMount(rack);
                      }}
                      className="px-2 py-0.5 bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 rounded text-[10px] font-semibold transition cursor-pointer"
                    >
                      + {t('locations.mountDevice')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Storage Shelves & Bins Matrix */}
      {childShelves.length > 0 && (
        <div className="space-y-2">
          <span className="text-xs uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-purple-400" /> {t('locations.shelvesAndBins', { count: childShelves.length })}
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {childShelves.map((shelf) => {
              const count = getSubLocationAssetCount(shelf.id);
              return (
                <div
                  key={shelf.id}
                  onClick={() => onSelectLocation(shelf)}
                  className="bg-surface hover:bg-surface-elevated border border-border hover:border-purple-500/40 rounded-xl p-3.5 shadow transition cursor-pointer group flex items-center justify-between"
                >
                  <div>
                    <span className="font-bold text-foreground text-xs group-hover:text-purple-400 block transition">
                      {shelf.name}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {t('locations.locationType')}: {shelf.location_type}
                    </span>
                  </div>
                  <span className="px-2 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/30 rounded-lg text-xs font-mono font-bold">
                    {t('locations.itemsCount', { count })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Sub-Rooms / Cages Matrix */}
      {childRooms.length > 0 && (
        <div className="space-y-2">
          <span className="text-xs uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-sky-400" /> {t('locations.subFacilitiesAndCages', { count: childRooms.length })}
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {childRooms.map((room) => (
              <div
                key={room.id}
                onClick={() => onSelectLocation(room)}
                className="bg-surface hover:bg-surface-elevated border border-border hover:border-sky-500/40 rounded-xl p-3.5 shadow transition cursor-pointer group flex items-center justify-between"
              >
                <div>
                  <span className="font-bold text-foreground text-xs group-hover:text-sky-400 block transition">
                    {room.name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">{room.code || room.location_type}</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-400 group-hover:translate-x-0.5 transition-transform" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
