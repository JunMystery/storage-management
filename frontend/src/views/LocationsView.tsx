import React, { useState, useEffect, useMemo } from 'react';
import { Location, Asset } from '../types';
import { request, api } from '../lib/api';
import { RackElevation } from '../components/RackElevation';
import { LocationAssetsTable } from '../components/LocationAssetsTable';
import { AssetDetailDrawer } from '../components/AssetDetailDrawer';
import { FacilityTopologyNav } from '../components/location/FacilityTopologyNav';
import { LocationModalsHost } from '../components/location/LocationModalsHost';
import { MapPin } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';

export const LocationsView: React.FC = () => {
  const { t } = useI18n();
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
      if (!selectedLocation && locList.length > 0) {
        const firstRack = locList.find((l) => l.location_type === 'rack') || locList[0];
        setSelectedLocation(firstRack);
      }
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
      alert(err.message || 'Failed to unmount asset');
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
      loadData();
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

  const openMountSlot = (u: number, asset?: Asset, rackOverride?: Location) => {
    setMountSlot(u);
    setMountAssetTarget(asset || null);
    setTargetRackForMount(rackOverride || (selectedLocation?.location_type === 'rack' ? selectedLocation : null));
    setShowMountModal(true);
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
            onOpenShiftModal={(asset) => openShiftModal(asset)}
            onRefresh={() => {
              if (selectedLocation?.id) loadRackElevation(selectedLocation.id);
              loadData();
            }}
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
          <div className="bg-surface rounded-xl border border-border h-full flex flex-col items-center justify-center text-slate-400 text-sm p-6 space-y-3">
            <MapPin className="w-12 h-12 text-slate-600" />
            <p>{t('locations.searchLocations')}</p>
            <button
              onClick={() => openAddModal()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold"
            >
              + {t('locations.addLocation')}
            </button>
          </div>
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
        onCloseMountModal={() => {
          setShowMountModal(false);
          setMountAssetTarget(null);
          setTargetRackForMount(null);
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
