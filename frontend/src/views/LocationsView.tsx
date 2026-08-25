import React, { useState, useEffect } from 'react';
import { Location, Asset } from '../types';
import { request, api } from '../lib/api';
import { RackElevation } from '../components/RackElevation';
import { LocationAssetsTable } from '../components/LocationAssetsTable';
import { AssetDetailDrawer } from '../components/AssetDetailDrawer';
import { LocationModal } from '../components/LocationModal';
import { MountAssetModal } from '../components/MountAssetModal';
import { RelocateAssetModal } from '../components/RelocateAssetModal';
import { Folder, ChevronRight, MapPin, Plus, Edit2, Trash2 } from 'lucide-react';

export const LocationsView: React.FC = () => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [rackAssets, setRackAssets] = useState<Asset[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modals state
  const [showLocationModal, setShowLocationModal] = useState<boolean>(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [defaultParentId, setDefaultParentId] = useState<string>('');

  const [showMountModal, setShowMountModal] = useState<boolean>(false);
  const [mountSlot, setMountSlot] = useState<number>(1);
  const [mountAssetTarget, setMountAssetTarget] = useState<Asset | null>(null);

  const [showRelocateModal, setShowRelocateModal] = useState<boolean>(false);
  const [relocateAssetTarget, setRelocateAssetTarget] = useState<Asset | null>(null);

  const loadTree = async () => {
    try {
      setIsLoading(true);
      const res = await request<Location[]>('/api/v1/locations/tree');
      setLocations(res || []);
      if (!selectedLocation && res && res.length > 0) {
        const firstRack = res.find((l) => l.location_type === 'rack') || res[0];
        setSelectedLocation(firstRack);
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
    if (selectedLocation && selectedLocation.location_type === 'rack') {
      loadRackElevation(selectedLocation.id);
    }
  }, [selectedLocation]);

  const handleUnmount = async (assetId: string) => {
    try {
      await request(`/api/v1/assets/${assetId}/unmount`, { method: 'POST' });
      if (selectedLocation?.location_type === 'rack') {
        loadRackElevation(selectedLocation.id);
      }
      setSelectedAsset(null);
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleDeleteLocation = async (e: React.MouseEvent | null, loc: Location) => {
    if (e) e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete ${loc.name}? This action cannot be undone.`)) {
      return;
    }
    try {
      await api.deleteLocation(loc.id);
      if (selectedLocation?.id === loc.id) {
        setSelectedLocation(null);
      }
      loadTree();
    } catch (err: any) {
      alert(err.message || 'Failed to delete location');
    }
  };

  const openAddModal = (parentId?: string) => {
    setEditingLocation(null);
    setDefaultParentId(parentId || '');
    setShowLocationModal(true);
  };

  const openEditModal = (e: React.MouseEvent | null, loc: Location) => {
    if (e) e.stopPropagation();
    setEditingLocation(loc);
    setShowLocationModal(true);
  };

  const openMountSlot = (u: number, asset?: Asset) => {
    setMountSlot(u);
    setMountAssetTarget(asset || null);
    setShowMountModal(true);
  };

  const openRelocate = (asset?: Asset) => {
    setRelocateAssetTarget(asset || null);
    setShowRelocateModal(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
      {/* Left Column: Spatial Navigator */}
      <div className="bg-surface rounded-xl border border-border p-5 shadow-lg flex flex-col h-full overflow-hidden">
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <h3 className="font-bold text-white tracking-wide flex items-center space-x-2">
            <Folder className="w-5 h-5 text-emerald-400" />
            <span>Facility Topology</span>
          </h3>
          <button
            onClick={() => openAddModal()}
            className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition"
          >
            <Plus className="w-3.5 h-3.5" /> Add Location
          </button>
        </div>

        <div className="flex-1 overflow-y-auto mt-4 space-y-1 pr-1">
          {isLoading ? (
            <div className="text-xs text-slate-400 py-4 text-center">Loading spatial tree...</div>
          ) : locations.length === 0 ? (
            <div className="text-xs text-slate-400 py-8 text-center space-y-3">
              <p>No locations configured yet.</p>
              <button
                onClick={() => openAddModal()}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold"
              >
                + Create Site / Room
              </button>
            </div>
          ) : (
            locations.map((loc) => {
              const isRack = loc.location_type === 'rack';
              const isSelected = selectedLocation?.id === loc.id;
              return (
                <div
                  key={loc.id}
                  onClick={() => setSelectedLocation(loc)}
                  style={{ paddingLeft: `${loc.level_depth * 14 + 8}px` }}
                  className={`group py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-between cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : isRack
                      ? 'text-slate-300 hover:bg-surface-elevated'
                      : 'text-slate-400 hover:text-white font-semibold'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <MapPin className={`w-3.5 h-3.5 flex-shrink-0 ${isRack ? 'text-emerald-400' : 'text-sky-400'}`} />
                    <span className="truncate">{loc.name}</span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      ({isRack ? `${loc.capacity_total || 42}U` : loc.location_type})
                    </span>
                  </div>

                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!isRack && (
                      <button
                        onClick={(e) => { e.stopPropagation(); openAddModal(loc.id); }}
                        title="Add child location"
                        className="p-1 hover:text-emerald-400"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      onClick={(e) => openEditModal(e, loc)}
                      title="Edit Location"
                      className="p-1 hover:text-sky-400"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteLocation(e, loc)}
                      title="Delete Location"
                      className="p-1 hover:text-rose-400"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 ml-1" />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Column: Dynamic Location Content */}
      <div className="lg:col-span-2 h-full flex flex-col">
        {selectedLocation?.location_type === 'rack' ? (
          <RackElevation
            rack={selectedLocation}
            assets={rackAssets}
            onSelectAsset={(asset) => setSelectedAsset(asset)}
            onMountSlot={(u) => openMountSlot(u)}
          />
        ) : selectedLocation ? (
          <LocationAssetsTable
            location={selectedLocation}
            onSelectAsset={(asset) => setSelectedAsset(asset)}
            onOpenRelocate={(asset) => openRelocate(asset)}
            onOpenMount={(asset) => openMountSlot(1, asset)}
            onEditLocation={() => openEditModal(null, selectedLocation)}
            onDeleteLocation={() => handleDeleteLocation(null, selectedLocation)}
          />
        ) : (
          <div className="bg-surface rounded-xl border border-border h-full flex flex-col items-center justify-center text-slate-400 text-sm p-6 space-y-3">
            <MapPin className="w-12 h-12 text-slate-600" />
            <p>Select a location from the topology navigator or create a new location.</p>
            <button
              onClick={() => openAddModal()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold"
            >
              + Create New Location
            </button>
          </div>
        )}
      </div>

      {/* Asset Detail Drawer */}
      <AssetDetailDrawer
        asset={selectedAsset}
        onClose={() => setSelectedAsset(null)}
        onUnmount={handleUnmount}
        onMount={(asset) => openMountSlot(1, asset)}
        onRelocate={(asset) => openRelocate(asset)}
      />

      {/* Location Modal */}
      {showLocationModal && (
        <LocationModal
          initialLocation={editingLocation}
          locationsList={locations}
          defaultParentId={defaultParentId}
          onClose={() => setShowLocationModal(false)}
          onSuccess={loadTree}
        />
      )}

      {/* Mount Asset Modal */}
      {showMountModal && (
        <MountAssetModal
          initialAsset={mountAssetTarget}
          targetRack={selectedLocation?.location_type === 'rack' ? selectedLocation : null}
          initialUSlot={mountSlot}
          locationsList={locations}
          onClose={() => {
            setShowMountModal(false);
            setMountAssetTarget(null);
          }}
          onSuccess={() => {
            if (selectedLocation?.location_type === 'rack') {
              loadRackElevation(selectedLocation.id);
            }
            loadTree();
          }}
        />
      )}

      {/* Relocate / Shelf Placement Modal */}
      {showRelocateModal && (
        <RelocateAssetModal
          initialAsset={relocateAssetTarget}
          targetLocation={selectedLocation}
          locationsList={locations}
          onClose={() => {
            setShowRelocateModal(false);
            setRelocateAssetTarget(null);
          }}
          onSuccess={() => {
            if (selectedLocation?.location_type === 'rack') {
              loadRackElevation(selectedLocation.id);
            }
            loadTree();
          }}
        />
      )}
    </div>
  );
};
