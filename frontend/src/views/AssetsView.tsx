import React, { useState, useEffect, useMemo } from 'react';
import { Asset, Location, Category } from '../types';
import { request } from '../lib/api';
import { categoryApi } from '../lib/categoryApi';
import { searchCollection } from '../lib/searchEngine';
import { useAppNavigation } from '../context/NavigationContext';
import { useEntityDetail } from '../components/details/useEntityDetail';
import { useAssetSelection } from '../hooks/useAssetSelection';
import { useI18n } from '../i18n/useI18n';
import { useDepartment } from '../context/DepartmentContext';
import { AssetModalsHost } from '../components/asset/AssetModalsHost';
import { AssetsViewHeader } from '../components/asset/AssetsViewHeader';
import { AssetBulkActionBar } from '../components/asset/AssetBulkActionBar';
import { AssetSerializedTable } from '../components/asset/AssetSerializedTable';
import { AssetFormView } from './details/AssetFormView';
import { AssetDetailView } from './details/AssetDetailView';
import {
  AssetFilterState,
  DEFAULT_ASSET_FILTERS,
  countActiveAssetFilters,
} from '../components/asset/AssetFilterDialog';

const ASSET_EXTRACTORS = [
  (a: Asset) => [a.asset_tag, a.serial_number, a.manufacturer, a.model_name, a.device_type, a.primary_ip, a.primary_mac, a.mgmt_ip, a.notes],
];

export const AssetsView: React.FC = () => {
  const { t } = useI18n();
  const { currentDepartmentId } = useDepartment();
  const { consumePendingFilters } = useAppNavigation();
  const { registerNavigationHandlers } = useEntityDetail();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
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
      const assetUrl = currentDepartmentId ? `/api/v1/assets?department_id=${currentDepartmentId}` : '/api/v1/assets';
      const [locRes, assetsRes, catsRes] = await Promise.all([
        request<Location[]>('/api/v1/locations/tree'),
        request<Asset[]>(assetUrl),
        categoryApi.listFlat().catch(() => []),
      ]);
      const assetList = assetsRes || [];
      setLocations(locRes || []);
      setAssets(assetList);
      setCategories(catsRes || []);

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
  }, [currentDepartmentId]);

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
    if (selectedCategoryId !== 'all') {
      const selectedCat = categories.find((c) => c.id === selectedCategoryId);
      if (selectedCat) {
        result = result.filter(
          (a) =>
            a.category_id === selectedCategoryId ||
            (a.category_path && a.category_path.startsWith(selectedCat.name_path))
        );
      }
    } else if (filters.categoryId !== 'all') {
      result = result.filter(
        (a) =>
          a.category_id === filters.categoryId ||
          (a.category_path && a.category_path.includes(filters.categoryId))
      );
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
  }, [assets, categories, selectedCategoryId, filters, searchQuery]);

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
        locations={locations}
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
    <div className="space-y-4">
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

      {/* Category Hierarchy Filter Bar */}
      {categories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <button
            onClick={() => setSelectedCategoryId('all')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedCategoryId === 'all'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'bg-surface-elevated text-slate-300 hover:text-white border border-border'
            }`}
          >
            {t('assets.allCategories')}
          </button>
          {categories
            .filter((c) => c.level_depth <= 1 && (c.classification === 'equipment' || c.classification === 'general'))
            .map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedCategoryId === cat.id
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'bg-surface-elevated text-slate-300 hover:text-white border border-border'
                }`}
              >
                {cat.name}
              </button>
            ))}
        </div>
      )}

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

      <AssetModalsHost
        locations={locations} categories={categories}
        showFilterDialog={showFilterDialog} setShowFilterDialog={setShowFilterDialog}
        filters={filters} setFilters={setFilters}
        showBatchModal={showBatchModal} setShowBatchModal={setShowBatchModal}
        showMountModal={showMountModal} setShowMountModal={setShowMountModal}
        showRelocateModal={showRelocateModal} setShowRelocateModal={setShowRelocateModal}
        showPOInboundModal={showPOInboundModal} setShowPOInboundModal={setShowPOInboundModal}
        isCatalogModalOpen={isCatalogModalOpen} setIsCatalogModalOpen={setIsCatalogModalOpen}
        showBulkStatusModal={showBulkStatusModal} setShowBulkStatusModal={setShowBulkStatusModal}
        modalAssetTarget={modalAssetTarget} setModalAssetTarget={setModalAssetTarget}
        selectedAssetIds={selectedAssetIds} setSelectedAssetIds={setSelectedAssetIds}
        onRefresh={loadData} matchCount={filteredAssets.length} totalCount={assets.length}
      />
    </div>
  );
};
