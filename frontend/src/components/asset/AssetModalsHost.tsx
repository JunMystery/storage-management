import React from 'react';
import { Asset, Location, Category } from '../../types';
import { BatchDeviceModal } from '../BatchDeviceModal';
import { MountAssetModal } from '../MountAssetModal';
import { RelocateAssetModal } from '../RelocateAssetModal';
import { POInboundAssetModal } from '../procurement/POInboundAssetModal';
import { CreateCatalogItemModal } from '../catalog/CreateCatalogItemModal';
import { AssetFilterDialog, AssetFilterState, DEFAULT_ASSET_FILTERS } from './AssetFilterDialog';
import { AssetBulkStatusModal } from './AssetBulkStatusModal';

interface AssetModalsHostProps {
  locations: Location[];
  categories: Category[];
  showFilterDialog: boolean;
  setShowFilterDialog: (v: boolean) => void;
  filters: AssetFilterState;
  setFilters: React.Dispatch<React.SetStateAction<AssetFilterState>>;
  showBatchModal: boolean;
  setShowBatchModal: (v: boolean) => void;
  showMountModal: boolean;
  setShowMountModal: (v: boolean) => void;
  showRelocateModal: boolean;
  setShowRelocateModal: (v: boolean) => void;
  showPOInboundModal: boolean;
  setShowPOInboundModal: (v: boolean) => void;
  isCatalogModalOpen: boolean;
  setIsCatalogModalOpen: (v: boolean) => void;
  showBulkStatusModal: boolean;
  setShowBulkStatusModal: (v: boolean) => void;
  modalAssetTarget: Asset | null;
  setModalAssetTarget: (v: Asset | null) => void;
  selectedAssetIds: string[];
  setSelectedAssetIds: (v: string[]) => void;
  onRefresh: () => void;
  matchCount?: number;
  totalCount?: number;
}

export const AssetModalsHost: React.FC<AssetModalsHostProps> = ({
  locations,
  categories,
  showFilterDialog,
  setShowFilterDialog,
  filters,
  setFilters,
  showBatchModal,
  setShowBatchModal,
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
  setSelectedAssetIds,
  onRefresh,
  matchCount,
  totalCount,
}) => {
  return (
    <>
      {showFilterDialog && (
        <AssetFilterDialog
          isOpen={showFilterDialog}
          filters={filters}
          locationsList={locations}
          categoriesList={categories}
          matchCount={matchCount}
          totalCount={totalCount}
          onClose={() => setShowFilterDialog(false)}
          onUpdateFilter={(k, v) => setFilters((prev) => ({ ...prev, [k]: v }))}
          onResetFilters={() => setFilters(DEFAULT_ASSET_FILTERS)}
        />
      )}

      {showBulkStatusModal && (
        <AssetBulkStatusModal
          isOpen={showBulkStatusModal}
          selectedAssetIds={selectedAssetIds}
          onClose={() => setShowBulkStatusModal(false)}
          onSuccess={() => {
            setSelectedAssetIds([]);
            onRefresh();
          }}
        />
      )}

      {showBatchModal && (
        <BatchDeviceModal
          locationsList={locations}
          onClose={() => setShowBatchModal(false)}
          onSuccess={onRefresh}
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
          onSuccess={onRefresh}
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
            onRefresh();
          }}
        />
      )}

      {showPOInboundModal && (
        <POInboundAssetModal
          isOpen={showPOInboundModal}
          onClose={() => setShowPOInboundModal(false)}
          onSuccess={onRefresh}
        />
      )}

      {isCatalogModalOpen && (
        <CreateCatalogItemModal
          isOpen={isCatalogModalOpen}
          initialType="asset_model"
          onClose={() => setIsCatalogModalOpen(false)}
          onSuccess={onRefresh}
        />
      )}
    </>
  );
};
