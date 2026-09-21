import React, { useState, useEffect, useMemo } from 'react';
import { Location, Asset, Department } from '../types';
import { request, api } from '../lib/api';
import { AssetDetailDrawer } from '../components/AssetDetailDrawer';
import { FacilityTopologyNav } from '../components/location/FacilityTopologyNav';
import { LocationModalsHost } from '../components/location/LocationModalsHost';
import { LocationTreePanel } from './LocationTreePanel';
import { dialog } from '../context/DialogContext';
import { useI18n } from '../i18n/useI18n';
import { useAuth } from '../context/AuthContext';
import { useDepartment } from '../context/DepartmentContext';

export const LocationsView: React.FC = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const {
    departments,
    userDepartments,
    currentDepartmentId,
    currentRole,
    canManageCurrentDept,
  } = useDepartment();

  const isAdmin = user?.role === 'admin';

  const accessibleDepartments = useMemo(() => {
    if (isAdmin) return departments;
    const userDeptMap = new Set(userDepartments.map((ud) => ud.department_id));
    return departments.filter((d) => userDeptMap.has(d.id));
  }, [isAdmin, departments, userDepartments]);

  const manageableDepartments = useMemo(() => {
    if (isAdmin) return departments;
    const managedMap = new Set(
      userDepartments.filter((ud) => ud.role === 'manager').map((ud) => ud.department_id)
    );
    return departments.filter((d) => managedMap.has(d.id));
  }, [isAdmin, departments, userDepartments]);

  const canManage = currentDepartmentId
    ? canManageCurrentDept
    : isAdmin || manageableDepartments.length > 0;
  const canOperate = currentDepartmentId
    ? canManage || currentRole === 'operator'
    : isAdmin || userDepartments.length > 0;

  const [locations, setLocations] = useState<Location[]>([]);
  const [allAssets, setAllAssets] = useState<Asset[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [rackAssets, setRackAssets] = useState<Asset[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modals state
  const [showLocationModal, setShowLocationModal] = useState<boolean>(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [defaultParentId, setDefaultParentId] = useState<string>('');
  const [targetDeptIdForModal, setTargetDeptIdForModal] = useState<string | undefined>(undefined);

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

  // Reset selected location & dept if switching department in header
  useEffect(() => {
    setSelectedLocation(null);
    setSelectedDepartment(null);
    setRackAssets([]);
    setSelectedAsset(null);
  }, [currentDepartmentId]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const locUrl = currentDepartmentId
        ? `/api/v1/locations/tree?department_id=${encodeURIComponent(currentDepartmentId)}`
        : '/api/v1/locations/tree';
      const [locsRes, assetsRes] = await Promise.all([
        request<Location[]>(locUrl),
        request<Asset[]>('/api/v1/assets'),
      ]);

      let filteredLocs = locsRes || [];
      let filteredAssets = assetsRes || [];
      if (currentDepartmentId) {
        filteredLocs = filteredLocs.filter((l) => l.department_id === currentDepartmentId);
        filteredAssets = filteredAssets.filter((a) => a.department_id === currentDepartmentId);
      } else if (!isAdmin) {
        const allowedDeptIds = new Set(accessibleDepartments.map((d) => d.id));
        filteredLocs = filteredLocs.filter((l) => l.department_id && allowedDeptIds.has(l.department_id));
        filteredAssets = filteredAssets.filter((a) => a.department_id && allowedDeptIds.has(a.department_id));
      }

      setLocations(filteredLocs);
      setAllAssets(filteredAssets);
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
  }, [currentDepartmentId]);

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

  const openAddModal = (parentId?: string, targetDeptId?: string) => {
    setEditingLocation(null);
    setDefaultParentId(parentId || '');
    setTargetDeptIdForModal(targetDeptId || (currentDepartmentId || undefined));
    setShowLocationModal(true);
  };

  const openEditModal = (e: React.MouseEvent | null, loc: Location) => {
    if (e) e.stopPropagation();
    setEditingLocation(loc);
    setTargetDeptIdForModal(loc.department_id);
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
        departments={accessibleDepartments}
        selectedDepartment={selectedDepartment}
        isAllDepartmentsMode={!currentDepartmentId}
        isLoading={isLoading}
        onSelectLocation={(loc) => {
          setSelectedLocation(loc);
          if (loc) setSelectedDepartment(null);
        }}
        onSelectDepartment={(dept) => {
          setSelectedDepartment(dept);
          setSelectedLocation(null);
        }}
        onOpenAddModal={canManage ? openAddModal : undefined}
        onOpenEditModal={canManage ? openEditModal : undefined}
        onDeleteLocation={isAdmin ? handleDeleteLocation : undefined}
      />

      <LocationTreePanel
        selectedLocation={selectedLocation}
        selectedDepartment={selectedDepartment}
        locations={locations}
        allAssets={allAssets}
        rackAssets={rackAssets}
        childLocations={childLocations}
        canManage={canManage}
        canOperate={canOperate}
        isAdmin={isAdmin}
        onSelectLocation={(loc) => {
          setSelectedLocation(loc);
          if (loc) setSelectedDepartment(null);
        }}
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
        departmentId={targetDeptIdForModal || currentDepartmentId || undefined}
        departmentsList={manageableDepartments}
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
