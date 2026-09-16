import React from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { Location, Asset } from '../../types';
import { useI18n } from '../../i18n/useI18n';

interface SpatialCapacitySectionProps {
  roomNodes: Location[];
  assets: Asset[];
  onNavigate: (v: string) => void;
}

export const SpatialCapacitySection: React.FC<SpatialCapacitySectionProps> = ({
  roomNodes,
  assets,
  onNavigate,
}) => {
  const { t } = useI18n();

  return (
    <div className="lg:col-span-2 bg-surface rounded-xl border border-border p-4 sm:p-5 shadow-lg">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-emerald-400" />
          <h3 className="font-bold text-foreground tracking-wide text-sm">{t('dashboard.spatialCapacity')}</h3>
        </div>
        <button
          onClick={() => onNavigate('locations')}
          className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 active:scale-95 transition-all"
        >
          <span>{t('dashboard.viewAllLocations')}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {roomNodes.length === 0 ? (
          <div className="col-span-full text-center py-6 text-slate-400 text-xs">{t('dashboard.noRoomsConfigured')}</div>
        ) : (
          roomNodes.slice(0, 6).map((room) => {
            const roomAssets = assets.filter((a) => a.location_id === room.id);
            const loadPct = Math.min(100, Math.max(10, roomAssets.length * 15));
            return (
              <div
                key={room.id}
                onClick={() => onNavigate('locations')}
                className="bg-surface-elevated/70 hover:bg-surface-elevated p-3 rounded-xl border border-border hover:border-emerald-500/40 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer group"
              >
                <div className="flex justify-between items-center text-xs mb-2">
                  <span className="font-bold text-foreground truncate group-hover:text-emerald-400 transition-colors">{room.name}</span>
                  <span className="font-mono text-emerald-400 font-bold text-[11px] shrink-0 ml-1">
                    {t('dashboard.assetsCount', { count: roomAssets.length })}
                  </span>
                </div>
                <div className="w-full bg-surface-light border border-border/40 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-emerald-600 to-teal-400 h-full rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${loadPct}%` }}
                  ></div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
