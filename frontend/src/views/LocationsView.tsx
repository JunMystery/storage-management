import React, { useState, useEffect, useMemo } from 'react';
import { Location, Asset } from '../types';
import { request, api } from '../lib/api';
import { AssetDetailDrawer } from '../components/AssetDetailDrawer';
import { FacilityTopologyNav } from '../components/location/FacilityTopologyNav';
import { LocationModalsHost } from '../components/location/LocationModalsHost';
import { LocationTreePanel } from './LocationTreePanel';
import { dialog } from '../context/DialogContext';
import { useI18n } from '../i18n/useI18n';
import { useAuth } from '../context/AuthContext';

export const LocationsView: React.FC = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const canManage = isAdmin || user?.role === 'manager';
  const canOperate = canManage || user?.role === 'operator';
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
      setLocations(locsRes || []);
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
      dialog.alert(err.message || t('locations.unmountError'), 'error');
    }
  };

  const handleDeleteLocation = async (e: React.MouseEvent | null, loc: Location) => {
    if (e) e.stopPropagation();
    if (!await dialog.confirm(t('locations.deleteConfirmPrompt', { name: loc.name }), 'danger')) return;
    try {
      await api.deleteLocation(loc.id);
      if (selectedLocation?.id === loc.id) setSelectedLocation(null);
      loadData();
    } catch (err: any) {
      dialog.alert(err.message || t('locations.deleteError'), 'error');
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
    openMountSlot(existing.length + 1, undefined, undefined, faceKey, 'mount');
  };

  const openRelocate = (asset?: Asset) => {
    setRelocateAssetTarget(asset || null);
    setShowRelocateModal(true);
  };

  const handleRackMutationSuccess = () => {
    if (selectedLocation?.location_type === 'rack') {
      loadRackElevation(selectedLocation.id);
    }
    loadData();
  };

  const handleCloseMountModal = () => {
    setShowMountModal(false);
    setMountAssetTarget(null);
    setTargetRackForMount(null);
    setMountFace('front');
    setMountMode('mount');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 h-[calc(100vh-7.5rem)]">
      <FacilityTopologyNav
        locations={locations}
        selectedLocation={selectedLocation}
        isLoading={isLoading}
        onSelectLocation={(loc) => setSelectedLocation(loc)}
        onOpenAddModal={canManage ? openAddModal : undefined}
        onOpenEditModal={canManage ? openEditModal : undefined}
        onDeleteLocation={isAdmin ? handleDeleteLocation : undefined}
      />

      <LocationTreePanel
        selectedLocation={selectedLocation}
        locations={locations}
        allAssets={allAssets}
        rackAssets={rackAssets}
        childLocations={childLocations}
        canManage={canManage}
        canOperate={canOperate}
        isAdmin={isAdmin}
        onSelectLocation={(loc) => setSelectedLocation(loc)}
        onSelectAsset={(asset) => setSelectedAsset(asset)}
        onMountSlot={openMountSlot}
        onMountZeroU={openMountZeroU}
        onOpenShiftModal={openShiftModal}
        onOpenRelocate={openRelocate}
        onOpenAddModal={openAddModal}
        onOpenEditModal={openEditModal}
        onDeleteLocation={handleDeleteLocation}
        loadRackElevation={loadRackElevation}
        loadData={loadData}
      />

      <AssetDetailDrawer
        asset={selectedAsset}
        onClose={() => setSelectedAsset(null)}
        onUnmount={canOperate ? handleUnmount : undefined}
        onMount={canOperate ? (asset) => openMountSlot(1, asset) : undefined}
        onRelocate={canOperate ? (asset) => openRelocate(asset) : undefined}
        onShift={canOperate ? (asset) => openShiftModal(asset) : undefined}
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
        onCloseMountModal={handleCloseMountModal}
        onMountSuccess={handleRackMutationSuccess}
        showRelocateModal={showRelocateModal}
        relocateAssetTarget={relocateAssetTarget}
        onCloseRelocateModal={() => { setShowRelocateModal(false); setRelocateAssetTarget(null); }}
        onRelocateSuccess={handleRackMutationSuccess}
        showShiftModal={showShiftModal}
        shiftAssetTarget={shiftAssetTarget}
        rackAssets={rackAssets}
        onCloseShiftModal={() => { setShowShiftModal(false); setShiftAssetTarget(null); }}
        onShiftSuccess={handleRackMutationSuccess}
      />
    </div>
  );
};
