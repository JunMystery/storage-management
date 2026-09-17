import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useUnifiedInventoryData } from '../hooks/useUnifiedInventoryData';
import { UnifiedInventoryRecord, DEFAULT_UNIFIED_FILTERS } from '../types/unifiedInventory';
import { Asset, Item } from '../types';
import { useAppNavigation } from '../context/NavigationContext';
import { useEntityDetail } from '../components/details/useEntityDetail';
import { UnifiedInventoryHeader } from '../components/inventory-assets/UnifiedInventoryHeader';
import { UnifiedInventoryKpi } from '../components/inventory-assets/UnifiedInventoryKpi';
import { UnifiedInventoryFilterBar } from '../components/inventory-assets/UnifiedInventoryFilterBar';
import { UnifiedInventoryTable } from '../components/inventory-assets/UnifiedInventoryTable';
import { UnifiedBulkActionBar } from '../components/inventory-assets/UnifiedBulkActionBar';
import { UnifiedModalsHost } from '../components/inventory-assets/UnifiedModalsHost';
import { AssetDetailView } from './details/AssetDetailView';
import { ItemDetailView } from './details/ItemDetailView';
import { AssetFormView } from './details/AssetFormView';
import { request } from '../lib/api';

export const InventoryAssetsView: React.FC = () => {
  const { navigateToView } = useAppNavigation();
  const { registerNavigationHandlers } = useEntityDetail();

  const {
    assets,
    items,
    locations,
    categories,
    isLoading,
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    filteredRecords,
    loadData,
  } = useUnifiedInventoryData();

  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [isAssetFormOpen, setIsAssetFormOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);

  // Modal states
  const [showMountModal, setShowMountModal] = useState(false);
  const [showRelocateModal, setShowRelocateModal] = useState(false);
  const [showBulkStatusModal, setShowBulkStatusModal] = useState(false);
  const [showPOInboundModal, setShowPOInboundModal] = useState(false);
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [modalAssetTarget, setModalAssetTarget] = useState<Asset | null>(null);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [activeItemTarget, setActiveItemTarget] = useState<Item | null>(null);

  useEffect(() => {
    registerNavigationHandlers({
      onNavigateToFullAsset: (assetId: string) => {
        const target = assets.find((a) => a.id === assetId || a.asset_tag === assetId);
        if (target) {
          setSelectedAsset(target);
          setSelectedItem(null);
        }
      },
      onNavigateToFullItem: (itemId: string) => {
        const target = items.find((i) => i.id === itemId || i.sku === itemId);
        if (target) {
          setSelectedItem(target);
          setSelectedAsset(null);
        }
      },
    });
  }, [assets, items, registerNavigationHandlers]);

  const toggleSelect = useCallback((key: string) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    setSelectedKeys((prev) => {
      const allSelected = filteredRecords.every((r) => prev.has(`${r.type}-${r.id}`));
      if (allSelected) return new Set();
      return new Set(filteredRecords.map((r) => `${r.type}-${r.id}`));
    });
  }, [filteredRecords]);

  const { selectedAssetIds, selectedConsumableIds } = useMemo(() => {
    const aIds: string[] = [];
    const cIds: string[] = [];
    for (const key of selectedKeys) {
      if (key.startsWith('asset-')) aIds.push(key.replace('asset-', ''));
      else if (key.startsWith('consumable-')) cIds.push(key.replace('consumable-', ''));
    }
    return { selectedAssetIds: aIds, selectedConsumableIds: cIds };
  }, [selectedKeys]);

  const handleInspectRecord = (record: UnifiedInventoryRecord) => {
    if (record.type === 'asset' && record.rawAsset) {
      setSelectedAsset(record.rawAsset);
      setSelectedItem(null);
    } else if (record.type === 'consumable' && record.rawItem) {
      setSelectedItem(record.rawItem);
      setSelectedAsset(null);
    }
  };

  const handleDeleteAsset = async (id: string, tag: string) => {
    if (!window.confirm(`Xác nhận xóa thiết bị ${tag}?`)) return;
    try {
      await request(`/api/v1/assets/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err) {
      console.error('Delete asset failed:', err);
    }
  };

  const handleBulkDelete = async () => {
    const total = selectedKeys.size;
    if (!window.confirm(`Xác nhận xóa ${total} mục đã chọn?`)) return;
    try {
      const deletes = [
        ...selectedAssetIds.map((id) => request(`/api/v1/assets/${id}`, { method: 'DELETE' })),
        ...selectedConsumableIds.map((id) => request(`/api/v1/items/${id}`, { method: 'DELETE' })),
      ];
      await Promise.all(deletes);
      setSelectedKeys(new Set());
      loadData();
    } catch (err) {
      console.error('Bulk delete failed:', err);
    }
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.type !== 'all') count++;
    if (filters.categoryId !== 'all') count++;
    if (filters.locationId !== 'all') count++;
    if (filters.status !== 'all') count++;
    return count;
  }, [filters]);

  const kpis = useMemo(() => ({
    totalAssets: assets.length,
    deployedAssets: assets.filter((a) => a.status === 'deployed').length,
    totalConsumables: items.length,
    lowStockCount: items.filter((i) => i.total_on_hand > 0 && i.total_on_hand <= i.min_stock_alert).length,
    outOfStockCount: items.filter((i) => i.total_on_hand <= 0).length,
  }), [assets, items]);

  if (isAssetFormOpen) {
    return (
      <AssetFormView
        locationsList={locations}
        initialAsset={editingAsset}
        onSuccess={() => {
          setIsAssetFormOpen(false);
          setEditingAsset(null);
          loadData();
        }}
        onBack={() => {
          setIsAssetFormOpen(false);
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
        onMount={(ast) => {
          setModalAssetTarget(ast);
          setShowMountModal(true);
        }}
        onRelocate={(ast) => {
          setModalAssetTarget(ast);
          setShowRelocateModal(true);
        }}
        onEdit={(ast) => {
          setEditingAsset(ast);
          setIsAssetFormOpen(true);
        }}
        onDelete={handleDeleteAsset}
      />
    );
  }

  if (selectedItem) {
    return (
      <ItemDetailView
        item={selectedItem}
        onBack={() => setSelectedItem(null)}
        onAdjustStock={(itm) => {
          setActiveItemTarget(itm);
          setShowAdjustModal(true);
        }}
        onIssueStock={(itm) => {
          setActiveItemTarget(itm);
          setShowIssueModal(true);
        }}
        onIntakeStock={() => navigateToView('procurement')}
      />
    );
  }

  return (
    <div className="space-y-3.5">
      <UnifiedInventoryHeader
        totalCount={filteredRecords.length}
        assetCount={assets.length}
        itemCount={items.length}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeFilterCount={activeFilterCount}
        onOpenFilterDialog={() => {}}
        onRefresh={loadData}
        onNewAsset={() => {
          setEditingAsset(null);
          setIsAssetFormOpen(true);
        }}
        onNewConsumable={() => navigateToView('procurement')}
        onOpenCatalog={() => setIsCatalogModalOpen(true)}
      />

      <UnifiedInventoryKpi
        totalAssets={kpis.totalAssets}
        deployedAssets={kpis.deployedAssets}
        totalConsumables={kpis.totalConsumables}
        lowStockCount={kpis.lowStockCount}
        outOfStockCount={kpis.outOfStockCount}
      />

      <UnifiedInventoryFilterBar
        filters={filters}
        setFilters={setFilters}
        categories={categories}
        locations={locations}
        onReset={() => setFilters(DEFAULT_UNIFIED_FILTERS)}
      />

      <UnifiedInventoryTable
        records={filteredRecords}
        isLoading={isLoading}
        selectedKeys={selectedKeys}
        onToggleSelect={toggleSelect}
        onSelectAll={toggleSelectAll}
        onInspectRecord={handleInspectRecord}
        onRelocateAsset={(ast) => {
          setModalAssetTarget(ast);
          setShowRelocateModal(true);
        }}
        onEditAsset={(ast) => {
          setEditingAsset(ast);
          setIsAssetFormOpen(true);
        }}
        onDeleteAsset={(ast) => handleDeleteAsset(ast.id, ast.asset_tag)}
        onAdjustConsumable={(itm) => {
          setActiveItemTarget(itm);
          setShowAdjustModal(true);
        }}
        onIssueConsumable={(itm) => {
          setActiveItemTarget(itm);
          setShowIssueModal(true);
        }}
      />

      <UnifiedBulkActionBar
        selectedAssetsCount={selectedAssetIds.length}
        selectedConsumablesCount={selectedConsumableIds.length}
        onClearSelection={() => setSelectedKeys(new Set())}
        onBulkDelete={handleBulkDelete}
        onBulkRelocate={() => {
          setModalAssetTarget(null);
          setShowRelocateModal(true);
        }}
        onBulkChangeStatus={() => setShowBulkStatusModal(true)}
      />

      <UnifiedModalsHost
        locations={locations}
        categories={categories}
        assets={assets}
        items={items}
        matchCount={filteredRecords.length}
        showMountModal={showMountModal}
        setShowMountModal={setShowMountModal}
        showRelocateModal={showRelocateModal}
        setShowRelocateModal={setShowRelocateModal}
        showPOInboundModal={showPOInboundModal}
        setShowPOInboundModal={setShowPOInboundModal}
        isCatalogModalOpen={isCatalogModalOpen}
        setIsCatalogModalOpen={setIsCatalogModalOpen}
        showBulkStatusModal={showBulkStatusModal}
        setShowBulkStatusModal={setShowBulkStatusModal}
        modalAssetTarget={modalAssetTarget}
        setModalAssetTarget={setModalAssetTarget}
        selectedAssetIds={selectedAssetIds}
        onSelectedAssetIdsChange={(ids) => {
          setSelectedKeys(new Set(ids.map((id) => `asset-${id}`)));
        }}
        showIssueModal={showIssueModal}
        setShowIssueModal={setShowIssueModal}
        showAdjustModal={showAdjustModal}
        setShowAdjustModal={setShowAdjustModal}
        activeItemTarget={activeItemTarget}
        setActiveItemTarget={setActiveItemTarget}
        onRefresh={loadData}
      />
    </div>
  );
};
