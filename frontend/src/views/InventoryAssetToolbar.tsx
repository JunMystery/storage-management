import React from 'react';
import { Asset, Item } from '../types';
import { UnifiedInventoryFilters, DEFAULT_UNIFIED_FILTERS } from '../types/unifiedInventory';
import { UnifiedInventoryHeader } from '../components/inventory-assets/UnifiedInventoryHeader';
import { UnifiedInventoryKpi } from '../components/inventory-assets/UnifiedInventoryKpi';
import { UnifiedInventoryFilterBar } from '../components/inventory-assets/UnifiedInventoryFilterBar';

export const calculateInventoryKpis = (assets: Asset[], items: Item[]) => ({
  totalAssets: assets.length,
  deployedAssets: assets.filter((a) => a.status === 'deployed').length,
  totalConsumables: items.length,
  lowStockCount: items.filter((i) => i.total_on_hand > 0 && i.total_on_hand <= i.min_stock_alert).length,
  outOfStockCount: items.filter((i) => i.total_on_hand <= 0).length,
});

export const countActiveInventoryFilters = (filters: UnifiedInventoryFilters): number => {
  let count = 0;
  if (filters.type !== 'all') count++;
  if (filters.categoryId !== 'all') count++;
  if (filters.locationId !== 'all') count++;
  if (filters.status !== 'all') count++;
  return count;
};

interface InventoryAssetToolbarProps {
  totalCount: number;
  assetCount: number;
  itemCount: number;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeFilterCount: number;
  onRefresh: () => void;
  onNewAsset: () => void;
  onNewConsumable: () => void;
  onOpenCatalog: () => void;
  kpis: {
    totalAssets: number;
    deployedAssets: number;
    totalConsumables: number;
    lowStockCount: number;
    outOfStockCount: number;
  };
  filters: UnifiedInventoryFilters;
  setFilters: React.Dispatch<React.SetStateAction<UnifiedInventoryFilters>>;
  categories: any[];
  locations: any[];
}

export const InventoryAssetToolbar: React.FC<InventoryAssetToolbarProps> = ({
  totalCount,
  assetCount,
  itemCount,
  searchQuery,
  setSearchQuery,
  activeFilterCount,
  onRefresh,
  onNewAsset,
  onNewConsumable,
  onOpenCatalog,
  kpis,
  filters,
  setFilters,
  categories,
  locations,
}) => {
  return (
    <>
      <UnifiedInventoryHeader
        totalCount={totalCount}
        assetCount={assetCount}
        itemCount={itemCount}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeFilterCount={activeFilterCount}
        onOpenFilterDialog={() => {}}
        onRefresh={onRefresh}
        onNewAsset={onNewAsset}
        onNewConsumable={onNewConsumable}
        onOpenCatalog={onOpenCatalog}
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
    </>
  );
};
