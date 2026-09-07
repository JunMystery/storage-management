import React, { useState, useEffect, useMemo } from 'react';
import { Item } from '../types';
import { request } from '../lib/api';
import { searchCollection } from '../lib/searchEngine';
import { useEntityDetail } from '../components/details/useEntityDetail';
import { CreateCatalogItemModal } from '../components/catalog/CreateCatalogItemModal';
import { EditCatalogItemModal } from '../components/catalog/EditCatalogItemModal';
import { BatchCatalogModal } from '../components/catalog/BatchCatalogModal';
import { CatalogViewHeader } from '../components/catalog/CatalogViewHeader';
import { CatalogKpiGrid } from '../components/catalog/CatalogKpiGrid';
import { CatalogTable } from '../components/catalog/CatalogTable';
import {
  CatalogFilterDialog,
  CatalogFilterState,
  DEFAULT_CATALOG_FILTERS,
  countActiveCatalogFilters,
} from '../components/catalog/CatalogFilterDialog';

const CATALOG_SEARCH_EXTRACTORS = [
  (item: Item) => [item.sku, item.name, item.category, item.manufacturer, item.model_name, item.device_type],
];

export const CatalogView: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filters, setFilters] = useState<CatalogFilterState>(DEFAULT_CATALOG_FILTERS);
  const [showFilterDialog, setShowFilterDialog] = useState<boolean>(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  const { openItemDetail } = useEntityDetail();

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await request<Item[]>('/api/v1/items');
      setItems(data || []);
    } catch (err) {
      console.error('Failed to load catalog items:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const availableManufacturers = useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => {
      if (i.manufacturer && i.manufacturer.trim()) {
        set.add(i.manufacturer.trim());
      }
    });
    return Array.from(set).sort();
  }, [items]);

  const filteredItems = useMemo(() => {
    let result = items;
    if (filters.type === 'hardware') {
      result = result.filter((i) => i.is_serialized);
    } else if (filters.type === 'consumable') {
      result = result.filter((i) => !i.is_serialized);
    }

    if (filters.category !== 'all') {
      result = result.filter((i) => i.category === filters.category);
    }

    if (filters.manufacturer !== 'all' && filters.manufacturer.trim() !== '') {
      result = result.filter(
        (i) => i.manufacturer && i.manufacturer.toLowerCase() === filters.manufacturer.toLowerCase()
      );
    }

    return searchCollection(result, searchQuery, CATALOG_SEARCH_EXTRACTORS);
  }, [items, filters, searchQuery]);

  const kpis = useMemo(() => {
    const totalBlueprints = items.length;
    const hardwareModels = items.filter((i) => i.is_serialized).length;
    const consumableParts = items.filter((i) => !i.is_serialized).length;
    const activeManufacturers = availableManufacturers.length;
    return { totalBlueprints, hardwareModels, consumableParts, activeManufacturers };
  }, [items, availableManufacturers]);

  const activeFilterCount = countActiveCatalogFilters(filters);

  return (
    <div className="space-y-4">
      <CatalogViewHeader
        totalCount={items.length}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeFilterCount={activeFilterCount}
        onOpenFilterDialog={() => setShowFilterDialog(true)}
        onOpenCreate={() => setIsCreateModalOpen(true)}
        onOpenBatch={() => setIsBatchModalOpen(true)}
        onRefresh={loadData}
      />

      <CatalogKpiGrid
        totalBlueprints={kpis.totalBlueprints}
        hardwareModels={kpis.hardwareModels}
        consumableParts={kpis.consumableParts}
        activeManufacturers={kpis.activeManufacturers}
      />

      <CatalogTable
        items={filteredItems}
        isLoading={isLoading}
        onSelectItem={(item) => openItemDetail(item)}
        onEditItem={(item) => setEditingItem(item)}
        onOpenCreate={() => setIsCreateModalOpen(true)}
      />

      {showFilterDialog && (
        <CatalogFilterDialog
          isOpen={showFilterDialog}
          filters={filters}
          availableManufacturers={availableManufacturers}
          onClose={() => setShowFilterDialog(false)}
          onUpdateFilter={(k, v) => setFilters((p) => ({ ...p, [k]: v }))}
          onResetFilters={() => setFilters(DEFAULT_CATALOG_FILTERS)}
        />
      )}

      {isCreateModalOpen && (
        <CreateCatalogItemModal
          isOpen={isCreateModalOpen}
          initialType="asset_model"
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={loadData}
        />
      )}

      {editingItem && (
        <EditCatalogItemModal
          isOpen={Boolean(editingItem)}
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSuccess={loadData}
        />
      )}

      {isBatchModalOpen && (
        <BatchCatalogModal
          isOpen={isBatchModalOpen}
          onClose={() => setIsBatchModalOpen(false)}
          onSuccess={loadData}
        />
      )}
    </div>
  );
};
