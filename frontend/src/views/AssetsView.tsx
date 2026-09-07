import React, { useState, useEffect, useMemo } from 'react';
import { Asset, Location } from '../types';
import { request } from '../lib/api';
import { searchCollection } from '../lib/searchEngine';
import { useAppNavigation } from '../context/NavigationContext';
import { useEntityDetail } from '../components/details/useEntityDetail';
import { useAssetSelection } from '../hooks/useAssetSelection';
import { BatchDeviceModal } from '../components/BatchDeviceModal';
import { MountAssetModal } from '../components/MountAssetModal';
import { RelocateAssetModal } from '../components/RelocateAssetModal';
import { POInboundAssetModal } from '../components/procurement/POInboundAssetModal';
import { CreateCatalogItemModal } from '../components/catalog/CreateCatalogItemModal';
import { AssetsViewHeader } from '../components/asset/AssetsViewHeader';
import { AssetBulkActionBar } from '../components/asset/AssetBulkActionBar';
import { AssetBulkStatusModal } from '../components/asset/AssetBulkStatusModal';
import { AssetSerializedTable } from '../components/asset/AssetSerializedTable';
import { AssetFormView } from './details/AssetFormView';
import { AssetDetailView } from './details/AssetDetailView';
import {
  AssetFilterDialog,
  AssetFilterState,
  DEFAULT_ASSET_FILTERS,
  countActiveAssetFilters,
} from '../components/asset/AssetFilterDialog';

const ASSET_EXTRACTORS = [
  (a: Asset) => [a.asset_tag, a.serial_number, a.manufacturer, a.model_name, a.device_type, a.primary_ip, a.primary_mac, a.mgmt_ip, a.notes],
];

export const AssetsView: React.FC = () => {
  const { consumePendingFilters } = useAppNavigation();
  const { registerNavigationHandlers } = useEntityDetail();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filter dialog & form state
  const [showFilterDialog, setShowFilterDialog] = useState<boolean>(false);
  const [filters, setFilters] = useState<AssetFilterState>(DEFAULT_ASSET_FILTERS);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);

  // Auxiliary modals
  const [showBatchModal, setShowBatchModal] = useState<boolean>(false);
  const [showMountModal, setShowMountModal] = useState<boolean>(false);
  const [showRelocateModal, setShowRelocateModal] = useState<boolean>(false);
  const [showPOInboundModal, setShowPOInboundModal] = useState<boolean>(false);
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState<boolean>(false);
  const [modalAssetTarget, setModalAssetTarget] = useState<Asset | null>(null);

  useEffect(() => {
    const pending = consumePendingFilters();
    if (pending) {
      if (pending.assetFilters) setFilters((prev) => ({ ...prev, ...pending.assetFilters }));
      if (pending.searchQuery !== undefined) setSearchQuery(pending.searchQuery);
    }
  }, [consumePendingFilters]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [locRes, assetsRes] = await Promise.all([
        request<Location[]>('/api/v1/locations/tree'),
        request<Asset[]>('/api/v1/assets'),
      ]);
      const assetList = assetsRes || [];
      setLocations(locRes || []);
      setAssets(assetList);

      if (selectedAsset) {
        const updated = assetList.find((a) => a.id === selectedAsset.id);
        if (updated) setSelectedAsset(updated);
      }
    } catch (err) {
      console.error('Failed to load assets data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    registerNavigationHandlers({
      onNavigateToFullAsset: (assetId: string) => {
        const target = assets.find((a) => a.id === assetId || a.asset_tag === assetId);
        if (target) setSelectedAsset(target);
      },
    });
  }, [assets, registerNavigationHandlers]);

  const filteredAssets = useMemo(() => {
    let result = assets;
    if (filters.deviceType !== 'all') {
      result = result.filter((a) => a.device_type === filters.deviceType);
    }
    if (filters.status !== 'all') {
      result = result.filter((a) => a.status === filters.status);
    }
    if (filters.locationId !== '') {
      result = result.filter((a) => a.location_id === filters.locationId);
    }
    if (filters.formFactorU !== 'all') {
      const u = Number(filters.formFactorU);
      result = result.filter((a) => (u >= 8 ? (a.rack_unit_height || 1) >= 8 : a.rack_unit_height === u));
    }
    if (filters.manufacturer.trim() !== '') {
      const m = filters.manufacturer.toLowerCase();
      result = result.filter((a) => a.manufacturer && a.manufacturer.toLowerCase().includes(m));
    }
    return searchCollection(result, searchQuery, ASSET_EXTRACTORS);
  }, [assets, filters, searchQuery]);

  const {
    selectedAssetIds,
    setSelectedAssetIds,
    showBulkStatusModal,
    setShowBulkStatusModal,
    toggleSelectAsset,
    toggleSelectAll,
    handleDeleteAsset,
    handleBulkDelete,
  } = useAssetSelection(filteredAssets, loadData);

  const activeFilterCount = countActiveAssetFilters(filters);

  if (isFormOpen) {
    return (
      <AssetFormView
        locationsList={locations}
        initialAsset={editingAsset}
        onSuccess={() => {
          setIsFormOpen(false);
          setEditingAsset(null);
          loadData();
        }}
        onBack={() => {
          setIsFormOpen(false);
          setEditingAsset(null);
        }}
      />
    );
  }

  if (selectedAsset) {
    return (
      <AssetDetailView
        asset={selectedAsset}
        onBack={() => setSelectedAsset(null)}
        onMount={(ast: Asset) => {
          setModalAssetTarget(ast);
          setShowMountModal(true);
        }}
        onRelocate={(ast: Asset) => {
          setModalAssetTarget(ast);
          setShowRelocateModal(true);
        }}
        onEdit={(ast: Asset) => {
          setEditingAsset(ast);
          setIsFormOpen(true);
        }}
        onDelete={handleDeleteAsset}
      />
    );
  }

  return (
    <div className="space-y-4 relative pb-16">
      <AssetsViewHeader
        serializedCount={assets.length}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeFilterCount={activeFilterCount}
        onOpenFilterDialog={() => setShowFilterDialog(true)}
        onOpenBatchModal={() => setShowBatchModal(true)}
        onOpenPOInboundModal={() => setShowPOInboundModal(true)}
        onOpenCreateCatalogModal={() => setIsCatalogModalOpen(true)}
      />

      <AssetSerializedTable
        assets={filteredAssets}
        isLoading={isLoading}
        selectedAssetIds={selectedAssetIds}
        onToggleSelect={toggleSelectAsset}
        onSelectAll={toggleSelectAll}
        onInspectAsset={(a: Asset) => setSelectedAsset(a)}
        onOpenMount={(a: Asset) => {
          setModalAssetTarget(a);
          setShowMountModal(true);
        }}
        onOpenRelocate={(a: Asset) => {
          setModalAssetTarget(a);
          setShowRelocateModal(true);
        }}
        onEditAsset={(a: Asset) => {
          setEditingAsset(a);
          setIsFormOpen(true);
        }}
        onDeleteAsset={handleDeleteAsset}
      />

      <AssetBulkActionBar
        selectedCount={selectedAssetIds.length}
        onClearSelection={() => setSelectedAssetIds([])}
        onBulkRelocate={() => {
          setModalAssetTarget(null);
          setShowRelocateModal(true);
        }}
        onBulkChangeStatus={() => setShowBulkStatusModal(true)}
        onBulkDelete={handleBulkDelete}
      />

      {showBulkStatusModal && (
        <AssetBulkStatusModal
          isOpen={showBulkStatusModal}
          selectedAssetIds={selectedAssetIds}
          onClose={() => setShowBulkStatusModal(false)}
          onSuccess={() => {
            setSelectedAssetIds([]);
            loadData();
          }}
        />
      )}

      {showFilterDialog && (
        <AssetFilterDialog
          isOpen={showFilterDialog}
          filters={filters}
          locationsList={locations}
          onClose={() => setShowFilterDialog(false)}
          onUpdateFilter={(k, v) => setFilters((p) => ({ ...p, [k]: v }))}
          onResetFilters={() => setFilters(DEFAULT_ASSET_FILTERS)}
        />
      )}

      {showBatchModal && (
        <BatchDeviceModal
          locationsList={locations}
          onClose={() => setShowBatchModal(false)}
          onSuccess={loadData}
        />
      )}

      {showMountModal && (
        <MountAssetModal
          initialAsset={modalAssetTarget}
          locationsList={locations}
          onClose={() => {
            setShowMountModal(false);
            setModalAssetTarget(null);
          }}
          onSuccess={loadData}
        />
      )}

      {showRelocateModal && (
        <RelocateAssetModal
          initialAsset={modalAssetTarget}
          initialAssetIds={selectedAssetIds}
          locationsList={locations}
          onClose={() => {
            setShowRelocateModal(false);
            setModalAssetTarget(null);
          }}
          onSuccess={() => {
            setSelectedAssetIds([]);
            loadData();
          }}
        />
      )}

      {showPOInboundModal && (
        <POInboundAssetModal
          isOpen={showPOInboundModal}
          onClose={() => setShowPOInboundModal(false)}
          onSuccess={loadData}
        />
      )}

      {isCatalogModalOpen && (
        <CreateCatalogItemModal
          isOpen={isCatalogModalOpen}
          initialType="asset_model"
          onClose={() => setIsCatalogModalOpen(false)}
          onSuccess={loadData}
        />
      )}
    </div>
  );
};
