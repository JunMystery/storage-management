import React, { useState, useEffect, useMemo } from 'react';
import { Location, Asset } from '../types';
import { request, api } from '../lib/api';
import { RackElevation } from '../components/RackElevation';
import { LocationAssetsTable } from '../components/LocationAssetsTable';
import { AssetDetailDrawer } from '../components/AssetDetailDrawer';
import { FacilityTopologyNav } from '../components/location/FacilityTopologyNav';
import { LocationModalsHost } from '../components/location/LocationModalsHost';
import { LocationLandingOverview } from '../components/location/LocationLandingOverview';
import { RoomAisleMatrix } from '../components/location/RoomAisleMatrix';
import { dialog } from '../context/DialogContext';

export const LocationsView: React.FC = () => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [allAssets, setAllAssets] = useState<Asset[]>([]);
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
  const [mountFace, setMountFace] = useState<'front' | 'rear' | 'both' | 'zero_u_left' | 'zero_u_right'>('front');
  const [mountMode, setMountMode] = useState<'mount' | 'reserve'>('mount');
  const [mountAssetTarget, setMountAssetTarget] = useState<Asset | null>(null);
  const [targetRackForMount, setTargetRackForMount] = useState<Location | null>(null);

  const [showRelocateModal, setShowRelocateModal] = useState<boolean>(false);
  const [relocateAssetTarget, setRelocateAssetTarget] = useState<Asset | null>(null);

  const [showShiftModal, setShowShiftModal] = useState<boolean>(false);
  const [shiftAssetTarget, setShiftAssetTarget] = useState<Asset | null>(null);

  const openShiftModal = (asset: Asset) => {
    setShiftAssetTarget(asset);
    setShowShiftModal(true);
  };

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [locsRes, assetsRes] = await Promise.all([
        request<Location[]>('/api/v1/locations/tree'),
        request<Asset[]>('/api/v1/assets'),
      ]);
      const locList = locsRes || [];
      setLocations(locList);
      setAllAssets(assetsRes || []);
    } catch (err) {
      console.error('Failed to load locations & assets:', err);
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
    loadData();
  }, []);

  useEffect(() => {
    if (selectedLocation && selectedLocation.location_type === 'rack') {
      loadRackElevation(selectedLocation.id);
    }
  }, [selectedLocation]);

  const childLocations = useMemo(() => {
    if (!selectedLocation) return [];
    return locations.filter((l) => l.parent_id === selectedLocation.id);
  }, [locations, selectedLocation]);

  const handleUnmount = async (assetId: string) => {
    try {
      await request(`/api/v1/assets/${assetId}/unmount`, { method: 'POST' });
      if (selectedLocation?.location_type === 'rack') {
        loadRackElevation(selectedLocation.id);
      }
      loadData();
      setSelectedAsset(null);
    } catch (err: any) {
      dialog.alert(err.message || 'Failed to unmount asset', 'error');
    }
  };

  const handleDeleteLocation = async (e: React.MouseEvent | null, loc: Location) => {
    if (e) e.stopPropagation();
    const ok = await dialog.confirm(`Are you sure you want to delete ${loc.name}? This action cannot be undone.`, 'danger');
    if (!ok) {
      return;
    }
    try {
      await api.deleteLocation(loc.id);
      if (selectedLocation?.id === loc.id) {
        setSelectedLocation(null);
      }
      loadData();
    } catch (err: any) {
      dialog.alert(err.message || 'Failed to delete location', 'error');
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

  const openMountSlot = (
    u: number,
    asset?: Asset,
    rackOverride?: Location,
    face: 'front' | 'rear' | 'both' | 'zero_u_left' | 'zero_u_right' = 'front',
    mode: 'mount' | 'reserve' = 'mount'
  ) => {
    setMountSlot(u);
    setMountAssetTarget(asset || null);
    setTargetRackForMount(rackOverride || (selectedLocation?.location_type === 'rack' ? selectedLocation : null));
    setMountFace(face);
    setMountMode(mode);
    setShowMountModal(true);
  };

  const openMountZeroU = (side: 'left' | 'right') => {
    const faceKey = side === 'left' ? 'zero_u_left' : 'zero_u_right';
    const existing = rackAssets.filter((a) => a.rack_face === faceKey);
    const nextSlot = existing.length + 1;
    openMountSlot(nextSlot, undefined, undefined, faceKey, 'mount');
  };

  const openRelocate = (asset?: Asset) => {
    setRelocateAssetTarget(asset || null);
    setShowRelocateModal(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 h-[calc(100vh-7.5rem)]">
      <FacilityTopologyNav
        locations={locations}
        selectedLocation={selectedLocation}
        isLoading={isLoading}
        onSelectLocation={(loc) => setSelectedLocation(loc)}
        onOpenAddModal={openAddModal}
        onOpenEditModal={openEditModal}
        onDeleteLocation={handleDeleteLocation}
      />

      <div className="lg:col-span-2 h-full flex flex-col min-w-0">
        {selectedLocation?.location_type === 'rack' ? (
          <RackElevation
            rack={selectedLocation}
            assets={rackAssets}
            onSelectAsset={(asset) => setSelectedAsset(asset)}
            onMountSlot={(u) => openMountSlot(u)}
            onMountZeroU={openMountZeroU}
            onOpenShiftModal={(asset) => openShiftModal(asset)}
            onRefresh={() => {
              if (selectedLocation?.id) loadRackElevation(selectedLocation.id);
              loadData();
            }}
          />
        ) : selectedLocation?.location_type === 'room' ? (
          <RoomAisleMatrix
            room={selectedLocation}
            racks={locations.filter(
              (l) =>
                l.location_type === 'rack' &&
                (l.parent_id === selectedLocation.id || l.id_path?.includes(selectedLocation.id))
            )}
            allAssets={allAssets}
            onSelectRack={(rack) => setSelectedLocation(rack)}
            onOpenAddRack={(roomId) => openAddModal(roomId)}
          />
        ) : selectedLocation ? (
          <LocationAssetsTable
            location={selectedLocation}
            childLocations={childLocations}
            allLocations={locations}
            allAssets={allAssets}
            onSelectLocation={(loc) => setSelectedLocation(loc)}
            onSelectAsset={(asset) => setSelectedAsset(asset)}
            onOpenRelocate={(asset) => openRelocate(asset)}
            onOpenMount={(asset, rack) => openMountSlot(1, asset, rack)}
            onEditLocation={() => openEditModal(null, selectedLocation)}
            onDeleteLocation={() => handleDeleteLocation(null, selectedLocation)}
            onRefresh={loadData}
          />
        ) : (
          <LocationLandingOverview
            locations={locations}
            allAssets={allAssets}
            onSelectLocation={(loc) => setSelectedLocation(loc)}
            onSelectAsset={(asset) => setSelectedAsset(asset)}
            onOpenAddModal={openAddModal}
            onOpenMount={(asset, rack) => openMountSlot(1, asset, rack)}
            onOpenRelocate={(asset) => openRelocate(asset)}
          />
        )}
      </div>

      <AssetDetailDrawer
        asset={selectedAsset}
        onClose={() => setSelectedAsset(null)}
        onUnmount={handleUnmount}
        onMount={(asset) => openMountSlot(1, asset)}
        onRelocate={(asset) => openRelocate(asset)}
        onShift={(asset) => openShiftModal(asset)}
      />

      <LocationModalsHost
        showLocationModal={showLocationModal}
        editingLocation={editingLocation}
        locations={locations}
        defaultParentId={defaultParentId}
        onCloseLocationModal={() => setShowLocationModal(false)}
        onLocationSuccess={loadData}
        showMountModal={showMountModal}
        mountAssetTarget={mountAssetTarget}
        selectedLocation={targetRackForMount || selectedLocation}
        mountSlot={mountSlot}
        mountFace={mountFace}
        mountMode={mountMode}
        onCloseMountModal={() => {
          setShowMountModal(false);
          setMountAssetTarget(null);
          setTargetRackForMount(null);
          setMountFace('front');
          setMountMode('mount');
        }}
        onMountSuccess={() => {
          if (selectedLocation?.location_type === 'rack') {
            loadRackElevation(selectedLocation.id);
          }
          loadData();
        }}
        showRelocateModal={showRelocateModal}
        relocateAssetTarget={relocateAssetTarget}
        onCloseRelocateModal={() => {
          setShowRelocateModal(false);
          setRelocateAssetTarget(null);
        }}
        onRelocateSuccess={() => {
          if (selectedLocation?.location_type === 'rack') {
            loadRackElevation(selectedLocation.id);
          }
          loadData();
        }}
        showShiftModal={showShiftModal}
        shiftAssetTarget={shiftAssetTarget}
        rackAssets={rackAssets}
        onCloseShiftModal={() => {
          setShowShiftModal(false);
          setShiftAssetTarget(null);
        }}
        onShiftSuccess={() => {
          if (selectedLocation?.location_type === 'rack') {
            loadRackElevation(selectedLocation.id);
          }
          loadData();
        }}
      />
    </div>
  );
};
