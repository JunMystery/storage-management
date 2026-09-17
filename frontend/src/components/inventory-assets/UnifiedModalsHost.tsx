import React from 'react';
import { Asset, Location, Category, Item } from '../../types';
import { AssetModalsHost } from '../asset/AssetModalsHost';
import { InventoryModalsHost } from '../inventory/InventoryModalsHost';
import { DEFAULT_ASSET_FILTERS } from '../asset/AssetFilterDialog';
import { DEFAULT_INVENTORY_FILTERS } from '../inventory/InventoryFilterDialog';

interface UnifiedModalsHostProps {
  locations: Location[];
  categories: Category[];
  assets: Asset[];
  items: Item[];
  matchCount: number;
  showMountModal: boolean;
  setShowMountModal: (show: boolean) => void;
  showRelocateModal: boolean;
  setShowRelocateModal: (show: boolean) => void;
  showPOInboundModal: boolean;
  setShowPOInboundModal: (show: boolean) => void;
  isCatalogModalOpen: boolean;
  setIsCatalogModalOpen: (open: boolean) => void;
  showBulkStatusModal: boolean;
  setShowBulkStatusModal: (show: boolean) => void;
  modalAssetTarget: Asset | null;
  setModalAssetTarget: (ast: Asset | null) => void;
  selectedAssetIds: string[];
  onSelectedAssetIdsChange: (ids: string[]) => void;
  showIssueModal: boolean;
  setShowIssueModal: (show: boolean) => void;
  showAdjustModal: boolean;
  setShowAdjustModal: (show: boolean) => void;
  activeItemTarget: Item | null;
  setActiveItemTarget: (item: Item | null) => void;
  onRefresh: () => void;
}

export const UnifiedModalsHost: React.FC<UnifiedModalsHostProps> = ({
  locations,
  categories,
  assets,
  items,
  matchCount,
  showMountModal,
  setShowMountModal,
  showRelocateModal,
  setShowRelocateModal,
  showPOInboundModal,
  setShowPOInboundModal,
  isCatalogModalOpen,
  setIsCatalogModalOpen,
  showBulkStatusModal,
  setShowBulkStatusModal,
  modalAssetTarget,
  setModalAssetTarget,
  selectedAssetIds,
  onSelectedAssetIdsChange,
  showIssueModal,
  setShowIssueModal,
  showAdjustModal,
  setShowAdjustModal,
  activeItemTarget,
  setActiveItemTarget,
  onRefresh,
}) => {
  return (
    <>
      <AssetModalsHost
        locations={locations}
        categories={categories}
        showFilterDialog={false}
        setShowFilterDialog={() => {}}
        filters={DEFAULT_ASSET_FILTERS}
        setFilters={() => {}}
        showBatchModal={false}
        setShowBatchModal={() => {}}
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
        setSelectedAssetIds={onSelectedAssetIdsChange}
        onRefresh={onRefresh}
        matchCount={matchCount}
        totalCount={assets.length}
      />

      <InventoryModalsHost
        items={items}
        locations={locations}
        categories={categories}
        showFilterDialog={false}
        setShowFilterDialog={() => {}}
        filters={DEFAULT_INVENTORY_FILTERS}
        setFilters={() => {}}
        showBatchModal={false}
        setShowBatchModal={() => {}}
        showIssueModal={showIssueModal}
        setShowIssueModal={setShowIssueModal}
        showAdjustModal={showAdjustModal}
        setShowAdjustModal={setShowAdjustModal}
        activeItemTarget={activeItemTarget}
        setActiveItemTarget={setActiveItemTarget}
        loadData={onRefresh}
        matchCount={matchCount}
        totalCount={items.length}
      />
    </>
  );
};
