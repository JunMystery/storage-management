import React from 'react';
import { ArrowUpRight, MapPin, Layers } from 'lucide-react';
import { Location, Asset } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { useAppNavigation } from '../../context/NavigationContext';

interface DashboardSpatialHeatmapProps {
  roomNodes: Location[];
  assets: Asset[];
}

export const DashboardSpatialHeatmap: React.FC<DashboardSpatialHeatmapProps> = ({
  roomNodes,
  assets,
}) => {
  const { t } = useI18n();
  const { navigateToView } = useAppNavigation();

  return (
    <div className="bg-surface rounded-2xl border border-border p-4 sm:p-5 shadow-sm">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-emerald-400" />
          <h3 className="font-bold text-foreground tracking-wide text-sm">
            {t('dashboard.capacityHeatmap')}
          </h3>
        </div>
        <button
          onClick={() => navigateToView('locations')}
          className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 active:scale-95 transition-all"
        >
          <span>{t('dashboard.viewAllLocations')}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {roomNodes.length === 0 ? (
          <div className="col-span-full text-center py-6 text-slate-400 text-xs">
            {t('dashboard.noRoomsConfigured')}
          </div>
        ) : (
          roomNodes.slice(0, 6).map((room) => {
            const roomAssets = assets.filter((a) => a.location_id === room.id);
            const occupiedU = roomAssets.reduce((sum, a) => sum + (a.rack_unit_height || 1), 0);
            const totalU = room.capacity_total || 42;
            const pct = Math.min(100, Math.round((occupiedU / totalU) * 100));

            const heatColor =
              pct >= 90
                ? 'bg-rose-500 text-rose-400'
                : pct >= 70
                ? 'bg-amber-500 text-amber-400'
                : 'bg-emerald-500 text-emerald-400';

            return (
              <div
                key={room.id}
                onClick={() => navigateToView('locations')}
                className="bg-surface-elevated/70 hover:bg-surface-elevated p-3 rounded-xl border border-border hover:border-emerald-500/40 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer group"
              >
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="font-bold text-foreground truncate group-hover:text-emerald-400 transition-colors">
                    {room.name}
                  </span>
                  <span className={`font-mono font-bold text-xs ${heatColor.split(' ')[1]}`}>
                    {pct}%
                  </span>
                </div>

                <div className="w-full bg-surface border border-border/40 h-2 rounded-full overflow-hidden mb-2">
                  <div
                    className={`${heatColor.split(' ')[0]} h-full rounded-full transition-all duration-500 ease-out`}
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <span className="flex items-center gap-1">
                    <Layers className="w-3 h-3 text-slate-500" />
                    {occupiedU} / {totalU} U
                  </span>
                  <span>{t('dashboard.assetsCount', { count: roomAssets.length })}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
