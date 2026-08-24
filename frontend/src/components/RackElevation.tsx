import React, { useState } from 'react';
import { Location, Asset } from '../types';
import { Lock, Unlock, Server, ShieldAlert } from 'lucide-react';

interface RackElevationProps {
  rack: Location;
  assets: Asset[];
  onSelectAsset: (asset: Asset) => void;
  onMountAsset?: (assetId: string, uStart: number) => void;
}

export const RackElevation: React.FC<RackElevationProps> = ({
  rack,
  assets,
  onSelectAsset,
}) => {
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [selectedFace, setSelectedFace] = useState<'front' | 'rear'>('front');

  const totalU = rack.capacity_total || 42;
  const uSlots = Array.from({ length: totalU }, (_, i) => totalU - i); // [42, 41, ..., 1]

  const getAssetColor = (status: string) => {
    switch (status) {
      case 'deployed':
        return 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300 hover:border-emerald-400';
      case 'reserved':
        return 'border-amber-500/60 bg-amber-950/40 text-amber-300 hover:border-amber-400';
      case 'in_repair':
        return 'border-rose-500/60 bg-rose-950/40 text-rose-300 hover:border-rose-400';
      default:
        return 'border-slate-600 bg-slate-800/40 text-slate-300 hover:border-slate-400';
    }
  };

  // Find asset that starts at unit `u`
  const getAssetStartingAt = (u: number): Asset | undefined => {
    return assets.find(
      (a) =>
        a.rack_unit_start === u &&
        (a.rack_face === selectedFace || a.rack_face === 'both')
    );
  };

  // Check if unit `u` is covered by a multi-U asset starting below it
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
            <h2 className="text-xl font-bold text-white tracking-wide">{rack.name}</h2>
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs px-2.5 py-0.5 rounded-full font-mono">
              {totalU}U Capacity
            </span>
          </div>
          <span className="text-xs text-slate-400 font-mono mt-0.5 block">{rack.name_path}</span>
        </div>

        <div className="flex items-center space-x-3">
          {/* Front / Rear Toggle */}
          <div className="bg-surface-elevated p-1 rounded-lg border border-border flex text-xs">
            <button
              onClick={() => setSelectedFace('front')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                selectedFace === 'front' ? 'bg-emerald-500 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Front View
            </button>
            <button
              onClick={() => setSelectedFace('rear')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                selectedFace === 'rear' ? 'bg-emerald-500 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Rear View
            </button>
          </div>

          {/* Edit Mode Lock Button */}
          <button
            onClick={() => setIsEditMode(!isEditMode)}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              isEditMode
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                : 'bg-surface-elevated text-slate-400 border-border hover:text-white'
            }`}
          >
            {isEditMode ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            <span>{isEditMode ? 'Layout Editing: ON' : 'Lock Layout'}</span>
          </button>
        </div>
      </div>

      {/* 2D Elevation Canvas */}
      <div className="flex-1 overflow-y-auto mt-4 pr-1">
        <div className="border-2 border-slate-700 rounded-lg bg-[#0B0F17] p-2">
          {uSlots.map((u) => {
            if (isSlotCovered(u)) {
              return null; // Multi-U server is spanning across this slot
            }

            const asset = getAssetStartingAt(u);

            if (asset) {
              const uHeight = asset.rack_unit_height || 1;
              const slotHeightPx = uHeight * 40; // 40px per 1U

              return (
                <div
                  key={u}
                  style={{ height: `${slotHeightPx}px` }}
                  onClick={() => onSelectAsset(asset)}
                  className={`relative flex items-center justify-between px-3 mb-1 rounded border shadow-md cursor-pointer transition-all ${getAssetColor(
                    asset.status
                  )}`}
                >
                  <div className="flex items-center space-x-3 truncate">
                    <span className="font-mono text-xs text-slate-400 w-8 font-semibold">
                      U{u + uHeight - 1 === u ? u : `${u + uHeight - 1}-${u}`}
                    </span>
                    <Server className="w-4 h-4 flex-shrink-0" />
                    <div className="truncate">
                      <span className="text-xs font-bold block truncate">
                        {asset.manufacturer} {asset.model_name}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        Tag: {asset.asset_tag} | SN: {asset.serial_number} {asset.primary_ip && `| IP: ${asset.primary_ip}`}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-black/40 border border-white/10">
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
                className="h-9 mb-1 flex items-center justify-between px-3 rounded border border-dashed border-slate-800 bg-[#0E131F]/50 hover:bg-slate-800/40 text-slate-600 transition-colors"
              >
                <span className="font-mono text-xs font-semibold w-8">U{u}</span>
                <span className="text-[10px] tracking-wider uppercase text-slate-600">Available</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
