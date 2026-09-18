import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useUnifiedInventoryData } from '../hooks/useUnifiedInventoryData';
import { UnifiedInventoryRecord } from '../types/unifiedInventory';
import { Asset, Item } from '../types';
import { useAppNavigation } from '../context/NavigationContext';
import { useEntityDetail } from '../components/details/useEntityDetail';
import { UnifiedInventoryTable } from '../components/inventory-assets/UnifiedInventoryTable';
import { UnifiedBulkActionBar } from '../components/inventory-assets/UnifiedBulkActionBar';
import { UnifiedModalsHost } from '../components/inventory-assets/UnifiedModalsHost';
import { AssetDetailView } from './details/AssetDetailView';
import { ItemDetailView } from './details/ItemDetailView';
import { AssetFormView } from './details/AssetFormView';
import { InventoryAssetToolbar, calculateInventoryKpis, countActiveInventoryFilters } from './InventoryAssetToolbar';
import { request } from '../lib/api';
import { useInventoryDialogState } from '../hooks/useInventoryDialogState';
import { useI18n } from '../i18n/useI18n';
import { dialog } from '../context/DialogContext';

export const InventoryAssetsView: React.FC = () => {
  const { t } = useI18n();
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

  const dialogState = useInventoryDialogState();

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

  const selectedAssetIds = useMemo(() => Array.from(selectedKeys).filter((k) => k.startsWith('asset-')).map((k) => k.slice(6)), [selectedKeys]);
  const selectedConsumableIds = useMemo(() => Array.from(selectedKeys).filter((k) => k.startsWith('consumable-')).map((k) => k.slice(11)), [selectedKeys]);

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
    if (!await dialog.confirm(t('assets.confirmDeleteAsset').replace('{tag}', tag))) return;
    try {
      await request(`/api/v1/assets/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err) {
      console.error('Delete asset failed:', err);
    }
  };

  const handleBulkDelete = async () => {
    if (!await dialog.confirm(t('assets.confirmDeleteBulk').replace('{count}', String(selectedKeys.size)))) return;
    try {
      await Promise.all([
        ...selectedAssetIds.map((id) => request(`/api/v1/assets/${id}`, { method: 'DELETE' })),
        ...selectedConsumableIds.map((id) => request(`/api/v1/items/${id}`, { method: 'DELETE' })),
      ]);
      setSelectedKeys(new Set());
      loadData();
    } catch (err) {
      console.error('Bulk delete failed:', err);
    }
  };

  const activeFilterCount = useMemo(() => countActiveInventoryFilters(filters), [filters]);
  const kpis = useMemo(() => calculateInventoryKpis(assets, items), [assets, items]);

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

  const modalsHost = (
    <UnifiedModalsHost
      locations={locations}
      categories={categories}
      assets={assets}
      items={items}
      matchCount={filteredRecords.length}
      showMountModal={dialogState.showMountModal}
      setShowMountModal={dialogState.setShowMountModal}
      showRelocateModal={dialogState.showRelocateModal}
      setShowRelocateModal={dialogState.setShowRelocateModal}
      showPOInboundModal={dialogState.showPOInboundModal}
      setShowPOInboundModal={dialogState.setShowPOInboundModal}
      isCatalogModalOpen={dialogState.isCatalogModalOpen}
      setIsCatalogModalOpen={dialogState.setIsCatalogModalOpen}
      showBulkStatusModal={dialogState.showBulkStatusModal}
      setShowBulkStatusModal={dialogState.setShowBulkStatusModal}
      modalAssetTarget={dialogState.modalAssetTarget}
      setModalAssetTarget={dialogState.setModalAssetTarget}
      selectedAssetIds={selectedAssetIds}
      onSelectedAssetIdsChange={(ids) => setSelectedKeys(new Set(ids.map((id) => `asset-${id}`)))}
      showIssueModal={dialogState.showIssueModal}
      setShowIssueModal={dialogState.setShowIssueModal}
      showAdjustModal={dialogState.showAdjustModal}
      setShowAdjustModal={dialogState.setShowAdjustModal}
      activeItemTarget={dialogState.activeItemTarget}
      setActiveItemTarget={dialogState.setActiveItemTarget}
      onRefresh={loadData}
    />
  );

  if (selectedAsset) {
    return (
      <>
        <AssetDetailView
          asset={selectedAsset}
          locations={locations}
          onBack={() => setSelectedAsset(null)}
          onMount={dialogState.openMount}
          onRelocate={dialogState.openRelocate}
          onEdit={(ast) => {
            setEditingAsset(ast);
            setIsAssetFormOpen(true);
          }}
          onDelete={handleDeleteAsset}
        />
        {modalsHost}
      </>
    );
  }

  if (selectedItem) {
    return (
      <>
        <ItemDetailView
          item={selectedItem}
          onBack={() => setSelectedItem(null)}
          onAdjustStock={dialogState.openAdjust}
          onIssueStock={dialogState.openIssue}
          onIntakeStock={() => navigateToView('procurement')}
        />
        {modalsHost}
      </>
    );
  }

  return (
    <div className="space-y-3.5">
      <InventoryAssetToolbar
        totalCount={filteredRecords.length}
        assetCount={assets.length}
        itemCount={items.length}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeFilterCount={activeFilterCount}
        onRefresh={loadData}
        onNewAsset={() => { setEditingAsset(null); setIsAssetFormOpen(true); }}
        onNewConsumable={() => navigateToView('procurement')}
        onOpenCatalog={() => dialogState.setIsCatalogModalOpen(true)}
        kpis={kpis}
        filters={filters}
        setFilters={setFilters}
        categories={categories}
        locations={locations}
      />

      <UnifiedInventoryTable
        records={filteredRecords}
        isLoading={isLoading}
        selectedKeys={selectedKeys}
        onToggleSelect={toggleSelect}
        onSelectAll={toggleSelectAll}
        onInspectRecord={handleInspectRecord}
        onRelocateAsset={dialogState.openRelocate}
        onEditAsset={(ast) => { setEditingAsset(ast); setIsAssetFormOpen(true); }}
        onDeleteAsset={(ast) => handleDeleteAsset(ast.id, ast.asset_tag)}
        onAdjustConsumable={dialogState.openAdjust}
        onIssueConsumable={dialogState.openIssue}
      />

      <UnifiedBulkActionBar
        selectedAssetsCount={selectedAssetIds.length}
        selectedConsumablesCount={selectedConsumableIds.length}
        onClearSelection={() => setSelectedKeys(new Set())}
        onBulkDelete={handleBulkDelete}
        onBulkRelocate={() => dialogState.openRelocate(null)}
        onBulkChangeStatus={() => dialogState.setShowBulkStatusModal(true)}
      />

      {modalsHost}
    </div>
  );
};
