import React from 'react';
import { Asset, Location } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { Zap, Server, Gauge } from 'lucide-react';

interface RackTelemetryBarProps {
  rack: Location;
  assets: Asset[];
}

export const RackTelemetryBar: React.FC<RackTelemetryBarProps> = ({ rack, assets }) => {
  const { t } = useI18n();
  const totalU = rack.capacity_total || 42;

  // Compute unique deployed U occupancy
  const occupiedU = assets.reduce((sum, a) => sum + (a.rack_unit_height || 1), 0);
  const occupancyPct = Math.min(100, Math.round((occupiedU / totalU) * 100));

  // Compute total electrical power wattage
  const totalWatts = assets.reduce((sum, a) => sum + (a.power_watts || 0), 0);
  const ratedWatts = 5000;
  const powerPct = Math.min(100, Math.round((totalWatts / ratedWatts) * 100));

  const getOccupancyColor = (pct: number) => {
    if (pct > 85) return 'bg-rose-500 text-rose-400';
    if (pct > 70) return 'bg-amber-500 text-amber-400';
    return 'bg-emerald-500 text-emerald-400';
  };

  const getPowerColor = (pct: number) => {
    if (pct > 85) return 'bg-rose-500 text-rose-400';
    if (pct > 70) return 'bg-amber-500 text-amber-400';
    return 'bg-sky-500 text-sky-400';
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-surface-elevated/70 rounded-xl border border-border text-xs mb-4 shadow-sm">
      {/* Space Occupancy */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-slate-400 flex items-center gap-1.5 font-medium">
            <Gauge className="w-3.5 h-3.5 text-emerald-400" />
            {t('locations.occupiedU')}
          </span>
          <span className="font-bold font-mono text-foreground">
            {occupiedU} / {totalU} U ({occupancyPct}%)
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-surface border border-border overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${getOccupancyColor(occupancyPct).split(' ')[0]}`}
            style={{ width: `${occupancyPct}%` }}
          />
        </div>
      </div>

      {/* Power Telemetry */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-slate-400 flex items-center gap-1.5 font-medium">
            <Zap className="w-3.5 h-3.5 text-sky-400" />
            {t('locations.rackPowerLoad')}
          </span>
          <span className="font-bold font-mono text-foreground">
            {totalWatts} W / {ratedWatts} W
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-surface border border-border overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${getPowerColor(powerPct).split(' ')[0]}`}
            style={{ width: `${powerPct}%` }}
          />
        </div>
      </div>

      {/* Hardware Count & Status */}
      <div className="flex items-center justify-between sm:justify-end gap-3 pl-2 sm:border-l border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Server className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Active Load</span>
            <span className="font-bold font-mono text-foreground text-xs">
              {assets.length} Devices
            </span>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Free Slots</span>
          <span className="font-bold font-mono text-emerald-400 text-xs">
            {Math.max(0, totalU - occupiedU)} U
          </span>
        </div>
      </div>
    </div>
  );
};
