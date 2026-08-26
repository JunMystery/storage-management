import React, { useEffect, useState, useMemo } from 'react';
import { Boxes, Plus, Search, Filter, RefreshCw } from 'lucide-react';
import { Item } from '../types';
import { request } from '../lib/api';
import { searchCollection } from '../lib/searchEngine';
import { useAppNavigation } from '../context/NavigationContext';
import { CreateItemModal, AdjustStockModal } from '../components/InventoryModals';
import { InventoryKpiGrid } from '../components/inventory/InventoryKpiGrid';
import { InventoryTable } from '../components/inventory/InventoryTable';
import { ItemDetailView } from './details/ItemDetailView';
import {
  InventoryFilterDialog,
  InventoryFilterState,
  DEFAULT_INVENTORY_FILTERS,
  countActiveInventoryFilters,
} from '../components/inventory/InventoryFilterDialog';
import { useEntityDetail } from '../components/details/useEntityDetail';
import { Button } from '../components/common/Button';
import { TextInput } from '../components/common/TextInput';
import { typography } from '../theme';

const INVENTORY_SEARCH_EXTRACTORS = [
  (i: Item) => [i.sku, i.name, i.category, i.unit_of_measure],
];

export const InventoryView: React.FC = () => {
  const { consumePendingFilters } = useAppNavigation();
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Filter dialog state
  const [showFilterDialog, setShowFilterDialog] = useState<boolean>(false);
  const [filters, setFilters] = useState<InventoryFilterState>(DEFAULT_INVENTORY_FILTERS);

  // Ingest any incoming navigation filter presets
  useEffect(() => {
    const pending = consumePendingFilters();
    if (pending) {
      if (pending.inventoryFilters) {
        setFilters((prev) => ({ ...prev, ...pending.inventoryFilters }));
      }
      if (pending.searchQuery !== undefined) {
        setSearchQuery(pending.searchQuery);
      }
    }
  }, [consumePendingFilters]);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [selectedItemForAdjust, setSelectedItemForAdjust] = useState<Item | null>(null);
  const [selectedItemForDetail, setSelectedItemForDetail] = useState<Item | null>(null);

  const { registerNavigationHandlers } = useEntityDetail();

  const loadItems = async () => {
    setIsLoading(true);
    try {
      const res = await request<Item[]>('/api/v1/items');
      const list = res || [];
      setItems(list);

      if (selectedItemForDetail) {
        const updated = list.find((i) => i.id === selectedItemForDetail.id);
        if (updated) setSelectedItemForDetail(updated);
      }
    } catch (err) {
      console.error('Failed to load inventory items:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  useEffect(() => {
    registerNavigationHandlers({
      onNavigateToFullItem: (itemId: string) => {
        const target = items.find((i) => i.id === itemId || i.sku === itemId);
        if (target) {
          setSelectedItemForDetail(target);
        } else {
          request<Item>('/api/v1/items/' + itemId)
            .then((itm) => itm && setSelectedItemForDetail(itm))
            .catch(() => {});
        }
      },
    });
  }, [items, registerNavigationHandlers]);

  const handleUpdateFilter = (key: keyof InventoryFilterState, val: string) => {
    setFilters((prev) => ({ ...prev, [key]: val }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_INVENTORY_FILTERS);
  };

  // Filtered and searched items
  const filteredItems = useMemo(() => {
    let result = items;

    // Apply Filter Criteria
    if (filters.category !== 'all') {
      result = result.filter((i) => i.category === filters.category);
    }
    if (filters.stockLevel === 'low_stock') {
      result = result.filter((i) => i.total_on_hand <= i.min_stock_alert && i.total_on_hand > 0);
    } else if (filters.stockLevel === 'out_of_stock') {
      result = result.filter((i) => i.total_on_hand <= 0);
    } else if (filters.stockLevel === 'in_stock') {
      result = result.filter((i) => i.total_on_hand > i.min_stock_alert);
    }

    if (filters.unitOfMeasure !== 'all') {
      result = result.filter((i) => i.unit_of_measure === filters.unitOfMeasure);
    }

    if (filters.serialization === 'serialized') {
      result = result.filter((i) => i.is_serialized);
    } else if (filters.serialization === 'bulk') {
      result = result.filter((i) => !i.is_serialized);
    }

    // Apply Unified Search Engine
    return searchCollection(result, searchQuery, INVENTORY_SEARCH_EXTRACTORS);
  }, [items, filters, searchQuery]);

  const activeFilterCount = countActiveInventoryFilters(filters);

  const totalSKUs = items.length;
  const totalUnits = items.reduce((acc, i) => acc + i.total_on_hand, 0);
  const lowStockCount = items.filter((i) => i.total_on_hand <= i.min_stock_alert && i.total_on_hand > 0).length;
  const outOfStockCount = items.filter((i) => i.total_on_hand <= 0).length;

  if (selectedItemForDetail) {
    return (
      <div className="space-y-3.5">
        <ItemDetailView
          item={selectedItemForDetail}
          onBack={() => setSelectedItemForDetail(null)}
          onAdjustStock={(item) => setSelectedItemForAdjust(item)}
        />
        <AdjustStockModal
          isOpen={!!selectedItemForAdjust}
          item={selectedItemForAdjust}
          onClose={() => setSelectedItemForAdjust(null)}
          onSuccess={loadItems}
        />
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className={typography.pageTitle + ' flex items-center space-x-2.5'}>
            <Boxes className="w-5 h-5 text-emerald-400" />
            <span>Stock Inventory & Consumables</span>
          </h1>
          <p className={typography.caption + ' mt-0.5'}>
            Track bulk parts, transceivers, patch cables, cold spares, and storage consumable balances.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <Button
            variant="secondary"
            onClick={loadItems}
            title="Refresh list"
            icon={<RefreshCw className={'w-4 h-4 ' + (isLoading ? 'animate-spin' : '')} />}
          />
          <Button
            variant="primary"
            onClick={() => setIsCreateModalOpen(true)}
            icon={<Plus className="w-4 h-4" />}
          >
            Register SKU
          </Button>
        </div>
      </div>

      <InventoryKpiGrid
        totalSKUs={totalSKUs}
        totalUnits={totalUnits}
        lowStockCount={lowStockCount}
        outOfStockCount={outOfStockCount}
      />

      {/* Filter Bar */}
      <div className="bg-surface border border-border rounded-xl p-3 shadow-md flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="w-full md:w-80">
          <TextInput
            placeholder="Search by SKU code, name, category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={<Search className="w-4 h-4 text-slate-400" />}
          />
        </div>

        <div className="flex items-center space-x-2.5 w-full md:w-auto">
          <button
            onClick={() => setShowFilterDialog(true)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 border rounded-xl text-xs font-semibold shadow transition ${
              activeFilterCount > 0
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 hover:bg-emerald-500/30'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            <Filter className="w-4 h-4 text-emerald-400" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.2 bg-emerald-500 text-slate-950 font-bold rounded-full text-[10px]">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <InventoryTable
        items={filteredItems}
        isLoading={isLoading}
        onAdjustItem={(item) => setSelectedItemForAdjust(item)}
        onSelectItem={(item) => setSelectedItemForDetail(item)}
      />

      <InventoryFilterDialog
        isOpen={showFilterDialog}
        onClose={() => setShowFilterDialog(false)}
        filters={filters}
        onUpdateFilter={handleUpdateFilter}
        onResetFilters={handleResetFilters}
      />

      <CreateItemModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={loadItems}
      />

      <AdjustStockModal
        isOpen={!!selectedItemForAdjust}
        item={selectedItemForAdjust}
        onClose={() => setSelectedItemForAdjust(null)}
        onSuccess={loadItems}
      />
    </div>
  );
};
