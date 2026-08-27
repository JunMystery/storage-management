import React, { useState } from 'react';
import { Location, Asset } from '../types';
import { Lock, Unlock, Server, Plus, Layers } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';

interface RackElevationProps {
  rack: Location;
  assets: Asset[];
  onSelectAsset: (asset: Asset) => void;
  onMountSlot?: (uSlot: number) => void;
}

export const RackElevation: React.FC<RackElevationProps> = ({
  rack,
  assets,
  onSelectAsset,
  onMountSlot,
}) => {
  const { t } = useI18n();
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [selectedFace, setSelectedFace] = useState<'front' | 'rear'>('front');

  const totalU = rack.capacity_total || 42;
  const uSlots = Array.from({ length: totalU }, (_, i) => totalU - i); // [42, 41, ..., 1]

  const getAssetColor = (status: string) => {
    switch (status) {
      case 'deployed':
        return 'border-emerald-500/60 hardware-chassis text-emerald-400 hover:border-emerald-400 hover:shadow-lg hover:shadow-emerald-500/10';
      case 'reserved':
        return 'border-amber-500/60 hardware-chassis text-amber-400 hover:border-amber-400 hover:shadow-lg hover:shadow-amber-500/10';
      case 'in_repair':
        return 'border-rose-500/60 hardware-chassis text-rose-400 hover:border-rose-400 hover:shadow-lg hover:shadow-rose-500/10';
      default:
        return 'border-border hardware-chassis text-foreground hover:border-slate-400';
    }
  };

  const getStatusLed = (status: string) => {
    switch (status) {
      case 'deployed':
        return <span className="w-2 h-2 rounded-full bg-emerald-400 animate-led-pulse shadow-sm shadow-emerald-400/50"></span>;
      case 'reserved':
        return <span className="w-2 h-2 rounded-full bg-amber-400 animate-led-pulse shadow-sm shadow-amber-400/50"></span>;
      case 'in_repair':
        return <span className="w-2 h-2 rounded-full bg-rose-400 animate-led-pulse shadow-sm shadow-rose-400/50"></span>;
      default:
        return <span className="w-2 h-2 rounded-full bg-slate-400"></span>;
    }
  };

  const getAssetStartingAt = (u: number): Asset | undefined => {
    return assets.find(
      (a) =>
        a.rack_unit_start === u &&
        (a.rack_face === selectedFace || a.rack_face === 'both')
    );
  };

  const isSlotCovered = (u: number): boolean => {
    return assets.some(
      (a) =>
        a.rack_unit_start !== undefined &&
        a.rack_unit_start < u &&
        a.rack_unit_start + a.rack_unit_height > u &&
        (a.rack_face === selectedFace || a.rack_face === 'both')
    );
  };

  return (
    <div className="bg-surface rounded-xl border border-border p-6 shadow-2xl flex flex-col h-full">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center space-x-3">
            <h2 className="text-xl font-bold text-foreground tracking-wide">{rack.name}</h2>
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs px-2.5 py-0.5 rounded-full font-mono">
              {t('locations.capacityUnits', { count: totalU })}
            </span>
          </div>
          <span className="text-xs text-slate-400 font-mono mt-0.5 block">{rack.name_path}</span>
        </div>

        <div className="flex items-center space-x-3">
          {onMountSlot && (
            <button
              onClick={() => onMountSlot(1)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition-all transform-gpu active:scale-90"
            >
              <Plus className="w-3.5 h-3.5" /> {t('locations.mountDevice')}
            </button>
          )}

          {/* Front / Rear Toggle */}
          <div className="bg-surface-elevated p-1 rounded-lg border border-border flex text-xs">
            <button
              onClick={() => setSelectedFace('front')}
              className={`px-3 py-1.5 rounded-md font-medium transition-all transform-gpu ${
                selectedFace === 'front' ? 'bg-emerald-500 text-white shadow' : 'text-slate-400 hover:text-foreground'
              }`}
            >
              {t('locations.frontFace')}
            </button>
            <button
              onClick={() => setSelectedFace('rear')}
              className={`px-3 py-1.5 rounded-md font-medium transition-all transform-gpu ${
                selectedFace === 'rear' ? 'bg-emerald-500 text-white shadow' : 'text-slate-400 hover:text-foreground'
              }`}
            >
              {t('locations.rearFace')}
            </button>
          </div>

          {/* Edit Mode Lock Button */}
          <button
            onClick={() => setIsEditMode(!isEditMode)}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all transform-gpu active:scale-90 ${
              isEditMode
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                : 'bg-surface-elevated text-slate-400 border-border hover:text-foreground'
            }`}
          >
            {isEditMode ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            <span>{isEditMode ? 'Mount Mode: ON' : 'Lock Rack'}</span>
          </button>
        </div>
      </div>

      {/* 2D Elevation Canvas */}
      <div className="flex-1 overflow-y-auto mt-4 pr-1">
        <div className="border border-border rounded-lg bg-surface-elevated/40 p-2.5 shadow-inner">
          {uSlots.map((u) => {
            if (isSlotCovered(u)) {
              return null;
            }

            const asset = getAssetStartingAt(u);

            if (asset) {
              const uHeight = asset.rack_unit_height || 1;
              const slotHeightPx = uHeight * 40;

              return (
                <div
                  key={u}
                  style={{ height: `${slotHeightPx}px` }}
                  onClick={() => onSelectAsset(asset)}
                  className={`relative flex items-center justify-between px-3.5 mb-1.5 rounded-md border shadow-md cursor-pointer transition-all duration-200 transform-gpu hover:scale-[1.015] hover:shadow-xl ${getAssetColor(
                    asset.status
                  )}`}
                >
                  <div className="flex items-center space-x-3 truncate">
                    <span className="font-mono text-xs text-slate-400 w-8 font-semibold">
                      U{u + uHeight - 1 === u ? u : `${u + uHeight - 1}-${u}`}
                    </span>
                    <Server className="w-4 h-4 flex-shrink-0" />
                    <div className="truncate">
                      <span className="text-xs font-bold block truncate text-foreground">
                        {asset.manufacturer} {asset.model_name}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        Tag: {asset.asset_tag} | SN: {asset.serial_number} {asset.primary_ip && `| IP: ${asset.primary_ip}`}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2.5">
                    {getStatusLed(asset.status)}
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-surface-elevated border border-border">
                      {asset.status}
                    </span>
                  </div>
                </div>
              );
            }

            // Empty Slot
            return (
              <div
                key={u}
                onClick={() => onMountSlot && (isEditMode ? onMountSlot(u) : undefined)}
                className={`h-9 mb-1.5 flex items-center justify-between px-3 rounded border border-dashed border-border/70 bg-surface/30 transition-all group ${
                  isEditMode ? 'cursor-pointer hover:border-emerald-500/60 hover:bg-emerald-500/10' : 'text-slate-400'
                }`}
              >
                <span className="font-mono text-xs font-semibold w-8 text-slate-400">U{u}</span>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] tracking-wider uppercase text-slate-400 group-hover:text-foreground">Available</span>
                  {onMountSlot && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onMountSlot(u);
                      }}
                      className="opacity-0 group-hover:opacity-100 px-2 py-0.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 rounded text-[10px] font-semibold transition transform-gpu"
                    >
                      <Layers className="w-3 h-3 inline mr-1" />
                      Mount Here
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
