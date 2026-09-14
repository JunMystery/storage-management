import React, { useState, useMemo } from 'react';
import { Location, Asset } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { Server, Gauge, Zap, Search, ArrowRight, Layers, Plus } from 'lucide-react';

interface RoomAisleMatrixProps {
  room: Location;
  racks: Location[];
  allAssets: Asset[];
  onSelectRack: (rack: Location) => void;
  onOpenAddRack?: (roomId: string) => void;
}

export const RoomAisleMatrix: React.FC<RoomAisleMatrixProps> = ({
  room,
  racks,
  allAssets,
  onSelectRack,
  onOpenAddRack,
}) => {
  const { t } = useI18n();
  const [search, setSearch] = useState('');

  const filteredRacks = useMemo(() => {
    if (!search.trim()) return racks;
    const q = search.toLowerCase();
    return racks.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.code && r.code.toLowerCase().includes(q)) ||
        (r.aisle && r.aisle.toLowerCase().includes(q))
    );
  }, [racks, search]);

  const aisleGroups = useMemo(() => {
    const groups: Record<string, Location[]> = {};
    filteredRacks.forEach((r) => {
      const aisleKey = r.aisle?.trim() || t('locations.unassignedAisle');
      if (!groups[aisleKey]) groups[aisleKey] = [];
      groups[aisleKey].push(r);
    });
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredRacks, t]);

  const getRackMetrics = (rackId: string, capacityTotal: number) => {
    const rackAssets = allAssets.filter(
      (a) => a.location_id === rackId && (a.status === 'deployed' || a.status === 'reserved')
    );
    const occupiedU = rackAssets.reduce((sum, a) => sum + (a.rack_unit_height || 1), 0);
    const totalU = capacityTotal || 42;
    const pct = Math.min(100, Math.round((occupiedU / totalU) * 100));
    const powerW = rackAssets.reduce((sum, a) => sum + (a.power_watts || 0), 0);
    return { count: rackAssets.length, occupiedU, totalU, pct, powerW };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-surface border border-border">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-foreground">{room.name}</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
              {racks.length} Racks
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">{t('locations.roomAisleMatrixTitle')}</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('locations.searchLocations')}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-surface-elevated border border-border rounded-lg text-foreground placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/60"
            />
          </div>
          {onOpenAddRack && (
            <button
              onClick={() => onOpenAddRack(room.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('locations.addLocation')}</span>
            </button>
          )}
        </div>
      </div>

      {aisleGroups.length === 0 ? (
        <div className="p-8 text-center text-slate-400 border border-dashed border-border rounded-xl">
          {t('locations.noMatchingLocations')}
        </div>
      ) : (
        aisleGroups.map(([aisleName, aisleRacks]) => (
          <div key={aisleName} className="space-y-3">
            <div className="flex items-center justify-between border-b border-border/80 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                {aisleName}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {aisleRacks.length} {t('locations.rack')}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {aisleRacks.map((rack) => {
                const metrics = getRackMetrics(rack.id, rack.capacity_total);
                return (
                  <div
                    key={rack.id}
                    onClick={() => onSelectRack(rack)}
                    className="group relative p-4 rounded-xl bg-surface border border-border hover:border-emerald-500/60 hover:shadow-lg transition-all cursor-pointer space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-foreground text-sm group-hover:text-emerald-400 transition-colors">
                          {rack.name}
                        </h3>
                        <span className="text-[11px] font-mono text-slate-400 block mt-0.5">
                          {rack.code || rack.barcode || 'RACK'} • {metrics.totalU}U
                        </span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Gauge className="w-3 h-3 text-emerald-400" />
                          {metrics.occupiedU} / {metrics.totalU} U
                        </span>
                        <span className="font-bold text-foreground">{metrics.pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-surface-elevated border border-border overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            metrics.pct > 85 ? 'bg-rose-500' : metrics.pct > 70 ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${metrics.pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span className="flex items-center gap-1">
                        <Server className="w-3 h-3 text-sky-400" />
                        {metrics.count} assets
                      </span>
                      <span className="flex items-center gap-1">
                        <Zap className="w-3 h-3 text-amber-400" />
                        {metrics.powerW} W
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
};
