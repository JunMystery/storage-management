import React, { useEffect, useState, useMemo } from 'react';
import { Search, ShoppingCart } from 'lucide-react';
import { FilterTriggerButton } from '../components/common/FilterTriggerButton';
import { Item, Location, Category } from '../types';
import { request } from '../lib/api';
import { categoryApi } from '../lib/categoryApi';
import { searchCollection } from '../lib/searchEngine';
import { useAppNavigation } from '../context/NavigationContext';
import { InventoryViewHeader } from '../components/inventory/InventoryViewHeader';
import { InventoryKpiGrid } from '../components/inventory/InventoryKpiGrid';
import { InventoryTable } from '../components/inventory/InventoryTable';
import { ItemDetailView } from './details/ItemDetailView';
import { InventoryModalsHost } from '../components/inventory/InventoryModalsHost';
import {
  InventoryFilterState,
  DEFAULT_INVENTORY_FILTERS,
  countActiveInventoryFilters,
} from '../components/inventory/InventoryFilterDialog';
import { useEntityDetail } from '../components/details/useEntityDetail';
import { useI18n } from '../i18n/useI18n';

const INVENTORY_SEARCH_EXTRACTORS = [
  (i: Item) => [i.sku, i.name, i.category, i.unit_of_measure],
];

export const InventoryView: React.FC = () => {
  const { t } = useI18n();
  const { navigateToView } = useAppNavigation();
  const { consumePendingFilters } = useAppNavigation();
  const [items, setItems] = useState<Item[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Filter dialog state
  const [showFilterDialog, setShowFilterDialog] = useState<boolean>(false);
  const [filters, setFilters] = useState<InventoryFilterState>(DEFAULT_INVENTORY_FILTERS);

  // Workflow Modal States
  const [showBatchModal, setShowBatchModal] = useState<boolean>(false);
  const [showIssueModal, setShowIssueModal] = useState<boolean>(false);
  const [showAdjustModal, setShowAdjustModal] = useState<boolean>(false);
  const [activeItemTarget, setActiveItemTarget] = useState<Item | null>(null);
  const [selectedItemForDetail, setSelectedItemForDetail] = useState<Item | null>(null);

  const { registerNavigationHandlers } = useEntityDetail();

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

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [itemsRes, locsRes, catsRes] = await Promise.all([
        request<Item[]>('/api/v1/items'),
        request<Location[]>('/api/v1/locations/tree'),
        categoryApi.listFlat().catch(() => []),
      ]);
      const list = itemsRes || [];
      setItems(list);
      setLocations(locsRes || []);
      setCategories(catsRes || []);

      if (selectedItemForDetail) {
        const updated = list.find((i) => i.id === selectedItemForDetail.id);
        if (updated) setSelectedItemForDetail(updated);
      }
    } catch (err) {
      console.error('Failed to load inventory data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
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

  const inStockItems = useMemo(() => {
    return items.filter((i) => i.total_on_hand > 0);
  }, [items]);

  const filteredItems = useMemo(() => {
    let result = inStockItems;
    const activeCatId = selectedCategoryId !== 'all' ? selectedCategoryId : (filters.categoryId !== 'all' ? filters.categoryId : null);
    if (activeCatId) {
      const selectedCat = categories.find((c) => c.id === activeCatId);
      if (selectedCat) {
        result = result.filter(
          (i) =>
            i.category_id === activeCatId ||
            (i.category_path && i.category_path.startsWith(selectedCat.name_path)) ||
            i.category === selectedCat.name ||
            i.category === selectedCat.name_path
        );
      }
    } else if (filters.category !== 'all') {
      result = result.filter((i) => i.category === filters.category);
    }
    if (filters.stockLevel === 'low_stock') {
      result = result.filter((i) => i.total_on_hand <= i.min_stock_alert);
    } else if (filters.stockLevel === 'in_stock') {
      result = result.filter((i) => i.total_on_hand > i.min_stock_alert);
    }
    if (filters.unitOfMeasure !== 'all') {
      result = result.filter((i) => i.unit_of_measure === filters.unitOfMeasure);
    }
    return searchCollection(result, searchQuery, INVENTORY_SEARCH_EXTRACTORS);
  }, [inStockItems, categories, selectedCategoryId, filters, searchQuery]);

  const activeFilterCount = countActiveInventoryFilters(filters);

  const kpis = useMemo(() => {
    const totalSKUs = inStockItems.length;
    const totalUnits = inStockItems.reduce((acc, i) => acc + i.total_on_hand, 0);
    const lowStockCount = inStockItems.filter((i) => i.total_on_hand <= i.min_stock_alert).length;
    const outOfStockCount = items.filter((i) => i.total_on_hand <= 0).length;
    return { totalSKUs, totalUnits, lowStockCount, outOfStockCount };
  }, [items, inStockItems]);

  if (selectedItemForDetail) {
    return (
      <ItemDetailView
        item={selectedItemForDetail}
        onBack={() => setSelectedItemForDetail(null)}
        onAdjustStock={(itm) => { setActiveItemTarget(itm); setShowAdjustModal(true); }}
        onIssueStock={(itm) => { setActiveItemTarget(itm); setShowIssueModal(true); }}
        onIntakeStock={(itm) => { setActiveItemTarget(itm); navigateToView('procurement'); }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <InventoryViewHeader
        itemCount={inStockItems.length}
        onOpenIntake={() => { setActiveItemTarget(null); navigateToView('procurement'); }}
        onOpenIssue={() => { setActiveItemTarget(null); setShowIssueModal(true); }}
        onOpenBatch={() => setShowBatchModal(true)}
        onRefresh={loadData}
      />

      <InventoryKpiGrid
        totalSKUs={kpis.totalSKUs}
        totalUnits={kpis.totalUnits}
        lowStockCount={kpis.lowStockCount}
        outOfStockCount={kpis.outOfStockCount}
        onNavigateToCatalog={() => navigateToView('catalog')}
      />

      {/* Category Hierarchy Quick-Filter Bar */}
      {categories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <button
            onClick={() => navigateToView('procurement')}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm"
            title={t('inventory.poIntakeNotice')}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>{t('inventory.createPORequisition')}</span>
          </button>
          <button
            onClick={() => setSelectedCategoryId('all')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedCategoryId === 'all'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'bg-surface-elevated text-slate-300 hover:text-white border border-border'
            }`}
          >
            {t('modules.assets.allCategories')}
          </button>
          {categories
            .filter((c) => c.level_depth <= 2 && (c.classification === 'consumable' || c.classification === 'spares' || c.classification === 'general' || !c.classification))
            .map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategoryId(cat.id === selectedCategoryId ? 'all' : cat.id)}
                className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                  selectedCategoryId === cat.id
                    ? 'bg-emerald-500 text-white shadow-sm font-semibold'
                    : 'bg-surface-elevated text-slate-300 hover:text-white border border-border'
                }`}
              >
                <span>{cat.name_path}</span>
                {typeof cat.item_count === 'number' && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      selectedCategoryId === cat.id ? 'bg-emerald-700 text-white' : 'bg-surface text-slate-400'
                    }`}
                  >
                    {cat.item_count}
                  </span>
                )}
              </button>
            ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('modules.inventory.searchPlaceholder')}
            className="w-full bg-surface border border-border rounded-xl pl-9 pr-3.5 py-1.5 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>

        <FilterTriggerButton
          activeCount={activeFilterCount}
          onClick={() => setShowFilterDialog(true)}
          shortcutHint="F"
        />
      </div>

      <InventoryTable
        items={filteredItems}
        isLoading={isLoading}
        onSelectItem={(item) => setSelectedItemForDetail(item)}
        onIntakeItem={() => { navigateToView('procurement'); }}
        onIssueItem={(item) => { setActiveItemTarget(item); setShowIssueModal(true); }}
        onAdjustItem={(item) => { setActiveItemTarget(item); setShowAdjustModal(true); }}
      />

      <InventoryModalsHost
        items={items}
        locations={locations}
        categories={categories}
        showFilterDialog={showFilterDialog}
        setShowFilterDialog={setShowFilterDialog}
        filters={filters}
        setFilters={setFilters}
        showBatchModal={showBatchModal}
        setShowBatchModal={setShowBatchModal}
        showIssueModal={showIssueModal}
        setShowIssueModal={setShowIssueModal}
        showAdjustModal={showAdjustModal}
        setShowAdjustModal={setShowAdjustModal}
        activeItemTarget={activeItemTarget}
        setActiveItemTarget={setActiveItemTarget}
        loadData={loadData}
        matchCount={filteredItems.length}
        totalCount={items.length}
      />
    </div>
  );
};
