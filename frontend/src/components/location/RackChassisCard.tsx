import React from 'react';
import { Asset } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { Server, Network, HardDrive, Zap, MoveVertical, Layers, Bookmark } from 'lucide-react';

interface RackChassisCardProps {
  asset: Asset;
  uSlot: number;
  isQuickShiftSource: boolean;
  isDimmed: boolean;
  onSelectAsset: (asset: Asset) => void;
  onStartQuickShift?: (asset: Asset) => void;
  onOpenShiftModal?: (asset: Asset) => void;
}

export const RackChassisCard: React.FC<RackChassisCardProps> = ({
  asset,
  uSlot,
  isQuickShiftSource,
  isDimmed,
  onSelectAsset,
  onStartQuickShift,
  onOpenShiftModal,
}) => {
  const { t } = useI18n();
  const uHeight = asset.rack_unit_height || 1;
  const slotHeightPx = Math.max(38, uHeight * 38);

  const getDeviceIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'switch':
      case 'router':
      case 'firewall':
        return <Network className="w-3.5 h-3.5 text-emerald-400" />;
      case 'storage':
      case 'san':
      case 'nas':
        return <HardDrive className="w-3.5 h-3.5 text-purple-400" />;
      case 'pdu':
      case 'ups':
        return <Zap className="w-3.5 h-3.5 text-amber-400" />;
      default:
        return <Server className="w-3.5 h-3.5 text-sky-400" />;
    }
  };

  const getStatusLed = (status: string) => {
    switch (status) {
      case 'deployed':
        return <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/50" />;
      case 'reserved':
        return <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shadow-sm shadow-amber-400/50" />;
      case 'in_repair':
        return <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse shadow-sm shadow-rose-400/50" />;
      default:
        return <span className="w-2 h-2 rounded-full bg-slate-500" />;
    }
  };

  const isReserved = asset.status === 'reserved';

  const borderClass = isQuickShiftSource
    ? 'border-cyan-400 ring-2 ring-cyan-400/50 bg-cyan-950/40'
    : isReserved
    ? 'border-dashed border-amber-500/50 bg-amber-500/10 hover:border-amber-400'
    : 'border-border bg-surface-elevated/90 hover:border-emerald-500/60 hover:shadow-lg';

  return (
    <div
      style={{ height: `${slotHeightPx}px` }}
      onClick={() => onSelectAsset(asset)}
      className={`group relative flex items-center justify-between px-3 mb-1.5 rounded-lg border cursor-pointer transition-all duration-150 transform-gpu ${borderClass} ${
        isDimmed ? 'opacity-25 grayscale' : 'opacity-100'
      }`}
    >
      {/* Left Rail Mounting Screws aesthetic */}
      <div className="absolute left-1 inset-y-0 flex flex-col justify-around pointer-events-none opacity-30">
        <span className="w-1 h-1 rounded-full bg-slate-400" />
        <span className="w-1 h-1 rounded-full bg-slate-400" />
      </div>

      {/* Main Info */}
      <div className="flex items-center space-x-2.5 pl-2 truncate min-w-0">
        <span className="font-mono text-xs text-slate-400 font-semibold w-9 flex-shrink-0">
          U{uHeight > 1 ? `${uSlot + uHeight - 1}-${uSlot}` : uSlot}
        </span>
        <div className="p-1 rounded bg-surface border border-border/50 flex-shrink-0">
          {isReserved ? <Bookmark className="w-3.5 h-3.5 text-amber-400" /> : getDeviceIcon(asset.device_type)}
        </div>
        <div className="truncate min-w-0">
          <div className="flex items-center gap-1.5 truncate">
            <span className="text-xs font-bold truncate text-foreground">
              {isReserved ? (asset.assigned_project || t('locations.reservedBadge')) : `${asset.manufacturer} ${asset.model_name}`}
            </span>
            <span className={`text-[9px] font-mono px-1 py-0.2 rounded border ${
              asset.is_full_depth !== false
                ? 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                : 'bg-sky-500/10 text-sky-400 border-sky-500/20'
            }`}>
              {asset.is_full_depth !== false ? t('locations.fullDepth') : t('locations.halfDepth')}
            </span>
            {asset.power_watts > 0 && (
              <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                {asset.power_watts}W
              </span>
            )}
          </div>
          <div className="text-[10px] text-slate-400 font-mono truncate">
            <span>Tag: {asset.asset_tag}</span>
            {asset.primary_ip && <span className="ml-2 text-sky-300">IP: {asset.primary_ip}</span>}
            <span className="ml-2 uppercase text-slate-500">({asset.rack_face})</span>
            {isReserved && asset.notes && <span className="ml-2 text-amber-300">Note: {asset.notes}</span>}
          </div>
        </div>
      </div>

      {/* Right Controls & Status */}
      <div className="flex items-center space-x-2 flex-shrink-0 pr-1">
        {/* Quick Shift Button */}
        {onStartQuickShift && (
          <button
            type="button"
            title={t('locations.shiftU')}
            onClick={(e) => {
              e.stopPropagation();
              onStartQuickShift(asset);
            }}
            className={`p-1 rounded border text-xs transition-all ${
              isQuickShiftSource
                ? 'bg-cyan-500 text-white border-cyan-400 shadow'
                : 'opacity-0 group-hover:opacity-100 bg-surface text-slate-300 border-border hover:text-emerald-400 hover:border-emerald-500/50'
            }`}
          >
            <MoveVertical className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Modal Shift Button */}
        {onOpenShiftModal && (
          <button
            type="button"
            title="Fine-tune slot & face"
            onClick={(e) => {
              e.stopPropagation();
              onOpenShiftModal(asset);
            }}
            className="opacity-0 group-hover:opacity-100 p-1 rounded border bg-surface text-slate-300 border-border hover:text-emerald-400 hover:border-emerald-500/50 transition-all text-xs"
          >
            <Layers className="w-3.5 h-3.5" />
          </button>
        )}

        <div className="flex items-center gap-1.5 pl-1">
          {getStatusLed(asset.status)}
          <span className="hidden sm:inline text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-surface border border-border text-slate-300">
            {asset.status}
          </span>
        </div>
      </div>

      {/* Right Rail Mounting Screws */}
      <div className="absolute right-1 inset-y-0 flex flex-col justify-around pointer-events-none opacity-30">
        <span className="w-1 h-1 rounded-full bg-slate-400" />
        <span className="w-1 h-1 rounded-full bg-slate-400" />
      </div>
    </div>
  );
};
