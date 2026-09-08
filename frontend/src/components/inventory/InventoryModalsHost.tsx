import React from 'react';
import { Item, Location, Category } from '../../types';
import { AdjustStockModal } from '../InventoryModals';
import { IssueConsumableModal } from './IssueConsumableModal';
import { IntakeConsumableModal } from './IntakeConsumableModal';
import { BatchConsumableModal } from './BatchConsumableModal';
import {
  InventoryFilterDialog,
  InventoryFilterState,
  DEFAULT_INVENTORY_FILTERS,
} from './InventoryFilterDialog';

interface InventoryModalsHostProps {
  items: Item[];
  locations: Location[];
  categories: Category[];
  showFilterDialog: boolean;
  setShowFilterDialog: (v: boolean) => void;
  filters: InventoryFilterState;
  setFilters: React.Dispatch<React.SetStateAction<InventoryFilterState>>;
  showBatchModal: boolean;
  setShowBatchModal: (v: boolean) => void;
  showIntakeModal: boolean;
  setShowIntakeModal: (v: boolean) => void;
  showIssueModal: boolean;
  setShowIssueModal: (v: boolean) => void;
  showAdjustModal: boolean;
  setShowAdjustModal: (v: boolean) => void;
  activeItemTarget: Item | null;
  setActiveItemTarget: (v: Item | null) => void;
  loadData: () => void;
  matchCount?: number;
  totalCount?: number;
}

export const InventoryModalsHost: React.FC<InventoryModalsHostProps> = ({
  items,
  locations,
  categories,
  showFilterDialog,
  setShowFilterDialog,
  filters,
  setFilters,
  showBatchModal,
  setShowBatchModal,
  showIntakeModal,
  setShowIntakeModal,
  showIssueModal,
  setShowIssueModal,
  showAdjustModal,
  setShowAdjustModal,
  activeItemTarget,
  setActiveItemTarget,
  loadData,
  matchCount,
  totalCount,
}) => {
  return (
    <>
      {showFilterDialog && (
        <InventoryFilterDialog
          isOpen={showFilterDialog}
          filters={filters}
          categoriesList={categories}
          matchCount={matchCount}
          totalCount={totalCount}
          onClose={() => setShowFilterDialog(false)}
          onUpdateFilter={(k, v) => setFilters((p) => ({ ...p, [k]: v }))}
          onResetFilters={() => setFilters(DEFAULT_INVENTORY_FILTERS)}
        />
      )}

      {showBatchModal && (
        <BatchConsumableModal
          onClose={() => setShowBatchModal(false)}
          onSuccess={loadData}
        />
      )}

      {showIntakeModal && (
        <IntakeConsumableModal
          initialItem={activeItemTarget}
          itemsList={items}
          locationsList={locations}
          onClose={() => {
            setShowIntakeModal(false);
            setActiveItemTarget(null);
          }}
          onSuccess={loadData}
        />
      )}

      {showIssueModal && (
        <IssueConsumableModal
          initialItem={activeItemTarget}
          itemsList={items}
          locationsList={locations}
          onClose={() => {
            setShowIssueModal(false);
            setActiveItemTarget(null);
          }}
          onSuccess={loadData}
        />
      )}

      {showAdjustModal && activeItemTarget && (
        <AdjustStockModal
          isOpen={showAdjustModal}
          item={activeItemTarget}
          onClose={() => {
            setShowAdjustModal(false);
            setActiveItemTarget(null);
          }}
          onSuccess={loadData}
        />
      )}
    </>
  );
};
