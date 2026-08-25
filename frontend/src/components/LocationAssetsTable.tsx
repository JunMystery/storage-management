import React, { useState, useEffect } from 'react';
import { Location, Asset } from '../types';
import { request } from '../lib/api';
import { MapPin, Plus, Layers, ArrowRightLeft, Eye } from 'lucide-react';

interface LocationAssetsTableProps {
  location: Location;
  onSelectAsset: (asset: Asset) => void;
  onOpenRelocate: (asset?: Asset) => void;
  onOpenMount: (asset?: Asset) => void;
  onEditLocation: () => void;
  onDeleteLocation: () => void;
}

export const LocationAssetsTable: React.FC<LocationAssetsTableProps> = ({
  location,
  onSelectAsset,
  onOpenRelocate,
  onOpenMount,
  onEditLocation,
  onDeleteLocation,
}) => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchLocationAssets = async () => {
    try {
      setIsLoading(true);
      const res = await request<Asset[]>(`/api/v1/assets?location_id=${location.id}`);
      setAssets(res || []);
    } catch (err) {
      console.error('Failed to load location assets:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLocationAssets();
  }, [location.id]);

  return (
    <div className="bg-surface rounded-xl border border-border p-6 shadow-xl flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center space-x-3">
            <h2 className="text-xl font-bold text-white tracking-wide">{location.name}</h2>
            <span className="bg-sky-500/10 text-sky-400 border border-sky-500/30 text-xs px-2.5 py-0.5 rounded-full capitalize font-semibold">
              {location.location_type}
            </span>
          </div>
          <span className="text-xs text-slate-400 font-mono mt-0.5 block">{location.name_path}</span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => onOpenRelocate()}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-900/20 transition"
          >
            <Plus className="w-4 h-4" /> Place Asset Here
          </button>
          <button
            onClick={onEditLocation}
            className="px-3 py-2 bg-surface-elevated hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition"
          >
            Edit
          </button>
          <button
            onClick={onDeleteLocation}
            className="px-3 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-xl text-xs font-semibold transition"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Assets Table */}
      <div className="flex-1 overflow-y-auto mt-4 rounded-xl border border-border/80 bg-surface-elevated/30">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-elevated text-slate-400 font-semibold border-b border-border uppercase tracking-wider sticky top-0">
            <tr>
              <th className="py-3 px-4">Asset Tag</th>
              <th className="py-3 px-4">Make & Model</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400">Loading location assets...</td>
              </tr>
            ) : assets.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-slate-400 space-y-3">
                  <MapPin className="w-8 h-8 text-slate-600 mx-auto" />
                  <p>No hardware assets placed at this location yet.</p>
                  <button
                    onClick={() => onOpenRelocate()}
                    className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold shadow transition"
                  >
                    + Place Asset on {location.name}
                  </button>
                </td>
              </tr>
            ) : (
              assets.map((asset) => (
                <tr key={asset.id} className="hover:bg-surface-elevated/60 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-white">{asset.asset_tag}</td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-white block">{asset.manufacturer} {asset.model_name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">SN: {asset.serial_number}</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-300 capitalize">{asset.device_type} ({asset.form_factor_u}U)</td>
                  <td className="py-3.5 px-4">
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      {asset.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-1.5">
                    <button
                      onClick={() => onOpenMount(asset)}
                      title="Mount to Rack"
                      className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded text-[11px] font-semibold transition"
                    >
                      <Layers className="w-3 h-3 inline mr-1" />
                      Mount
                    </button>
                    <button
                      onClick={() => onOpenRelocate(asset)}
                      title="Relocate to another shelf or room"
                      className="px-2.5 py-1 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded text-[11px] font-semibold transition"
                    >
                      <ArrowRightLeft className="w-3 h-3 inline mr-1" />
                      Move
                    </button>
                    <button
                      onClick={() => onSelectAsset(asset)}
                      title="View Details"
                      className="px-2.5 py-1 bg-surface-elevated hover:bg-slate-700 text-slate-300 rounded text-[11px] font-semibold transition"
                    >
                      <Eye className="w-3 h-3 inline mr-1" />
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
