import React from 'react';
import { ArrowUpRight } from 'lucide-react';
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
        <h3 className="font-bold text-white tracking-wide text-sm">{t('dashboard.spatialCapacity')}</h3>
        <button
          onClick={() => onNavigate('locations')}
          className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center"
        >
          {t('dashboard.viewAllLocations')} <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
        </button>
      </div>

      <div className="mt-3.5 space-y-2.5">
        {roomNodes.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-xs">No spatial rooms configured yet.</div>
        ) : (
          roomNodes.slice(0, 3).map((room) => {
            const roomAssets = assets.filter((a) => a.location_id === room.id);
            return (
              <div key={room.id} className="bg-surface-elevated p-3 rounded-lg border border-border">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-bold text-white">{room.name}</span>
                  <span className="font-mono text-emerald-400 font-semibold">
                    {t('dashboard.assetsCount', { count: roomAssets.length })}
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all"
                    style={{ width: `${Math.min(100, Math.max(15, roomAssets.length * 15))}%` }}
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
