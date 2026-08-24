import React, { useState, useEffect } from 'react';
import { Location, Asset } from '../types';
import { request } from '../lib/api';
import { RackElevation } from '../components/RackElevation';
import { AssetDetailDrawer } from '../components/AssetDetailDrawer';
import { Folder, ChevronRight, MapPin, Plus } from 'lucide-react';

export const LocationsView: React.FC = () => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedRack, setSelectedRack] = useState<Location | null>(null);
  const [rackAssets, setRackAssets] = useState<Asset[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadTree = async () => {
    try {
      setIsLoading(true);
      const res = await request<Location[]>('/api/v1/locations/tree');
      setLocations(res || []);
      // Auto-select first rack if available
      const firstRack = (res || []).find((l) => l.location_type === 'rack');
      if (firstRack) {
        setSelectedRack(firstRack);
      }
    } catch (err) {
      console.error('Failed to load locations:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadRackElevation = async (rackId: string) => {
    try {
      const res = await request<Asset[]>(`/api/v1/assets/rack/${rackId}/elevation`);
      setRackAssets(res || []);
    } catch (err) {
      console.error('Failed to load rack elevation:', err);
    }
  };

  useEffect(() => {
    loadTree();
  }, []);

  useEffect(() => {
    if (selectedRack) {
      loadRackElevation(selectedRack.id);
    }
  }, [selectedRack]);

  const handleUnmount = async (assetId: string) => {
    try {
      await request(`/api/v1/assets/${assetId}/unmount`, { method: 'POST' });
      if (selectedRack) {
        loadRackElevation(selectedRack.id);
      }
      setSelectedAsset(null);
    } catch (err) {
      alert((err as Error).message);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
      {/* Left Column: Location Tree Navigator */}
      <div className="bg-surface rounded-xl border border-border p-5 shadow-lg flex flex-col h-full overflow-hidden">
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <h3 className="font-bold text-white tracking-wide flex items-center space-x-2">
            <Folder className="w-5 h-5 text-emerald-400" />
            <span>Facility Topology</span>
          </h3>
        </div>

        <div className="flex-1 overflow-y-auto mt-4 space-y-1 pr-1">
          {isLoading ? (
            <div className="text-xs text-slate-400 py-4 text-center">Loading spatial tree...</div>
          ) : locations.length === 0 ? (
            <div className="text-xs text-slate-400 py-4 text-center">No locations configured yet.</div>
          ) : (
            locations.map((loc) => {
              const isRack = loc.location_type === 'rack';
              const isSelected = selectedRack?.id === loc.id;
              return (
                <div
                  key={loc.id}
                  onClick={() => isRack && setSelectedRack(loc)}
                  style={{ paddingLeft: `${loc.level_depth * 16 + 8}px` }}
                  className={`py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-between cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : isRack
                      ? 'text-slate-300 hover:bg-surface-elevated'
                      : 'text-slate-400 hover:text-white font-semibold'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <MapPin className={`w-3.5 h-3.5 ${isRack ? 'text-emerald-400' : 'text-slate-500'}`} />
                    <span className="truncate">{loc.name}</span>
                  </div>
                  {isRack && <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Column: 2D Interactive Rack Elevation Canvas */}
      <div className="lg:col-span-2 h-full">
        {selectedRack ? (
          <RackElevation
            rack={selectedRack}
            assets={rackAssets}
            onSelectAsset={(asset) => setSelectedAsset(asset)}
          />
        ) : (
          <div className="bg-surface rounded-xl border border-border h-full flex items-center justify-center text-slate-400 text-sm">
            Select a rack from the left tree navigator to view 2D Elevation.
          </div>
        )}
      </div>

      {/* Slide-out Asset Detail Drawer */}
      <AssetDetailDrawer
        asset={selectedAsset}
        onClose={() => setSelectedAsset(null)}
        onUnmount={handleUnmount}
      />
    </div>
  );
};
