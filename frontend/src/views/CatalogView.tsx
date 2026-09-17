import React, { useState, useEffect, useMemo } from 'react';
import { Item, Category } from '../types';
import { request } from '../lib/api';
import { categoryApi } from '../lib/categoryApi';
import { searchCollection } from '../lib/searchEngine';
import { useAppNavigation } from '../context/NavigationContext';
import { useI18n } from '../i18n/useI18n';
import { useAuth } from '../context/AuthContext';
import { CreateCatalogItemModal } from '../components/catalog/CreateCatalogItemModal';
import { EditCatalogItemModal } from '../components/catalog/EditCatalogItemModal';
import { BatchCatalogModal } from '../components/catalog/BatchCatalogModal';
import { CatalogViewHeader } from '../components/catalog/CatalogViewHeader';
import { CatalogKpiGrid } from '../components/catalog/CatalogKpiGrid';
import { CatalogTable } from '../components/catalog/CatalogTable';
import { ItemDetailDrawer } from '../components/catalog/ItemDetailDrawer';
import { Library, Network } from 'lucide-react';
import { SubTabBar, TabItem } from '../components/common/SubTabBar';
import { CategoriesView } from './CategoriesView';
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
  const { getViewActiveTab, setViewActiveTab, setSubBreadcrumb } = useAppNavigation();
  const { t } = useI18n();
  const { user } = useAuth();
  const canManageCatalog = user?.role === 'admin' || user?.role === 'manager';
  const activeTab = getViewActiveTab('catalog', 'catalog');

  const catalogTabs: TabItem[] = [
    { id: 'catalog', label: t('nav.tabCatalog'), icon: Library },
    { id: 'categories', label: t('nav.tabCategories'), icon: Network },
  ];

  const handleTabChange = (tabId: string) => {
    setViewActiveTab('catalog', tabId);
    if (tabId === 'categories') {
      setSubBreadcrumb({
        label: t('nav.tabCategories'),
        labelKey: 'nav.tabCategories',
        onBack: () => handleTabChange('catalog'),
      });
    } else {
      setSubBreadcrumb(null);
    }
  };
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filters, setFilters] = useState<CatalogFilterState>(DEFAULT_CATALOG_FILTERS);
  const [showFilterDialog, setShowFilterDialog] = useState<boolean>(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [detailItem, setDetailItem] = useState<Item | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [itemsData, catsData] = await Promise.all([
        request<Item[]>('/api/v1/items'),
        categoryApi.listFlat().catch(() => []),
      ]);
      setItems(itemsData || []);
      setCategories(catsData || []);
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

    if (selectedCategoryId !== 'all') {
      const selectedCat = categories.find((c) => c.id === selectedCategoryId);
      if (selectedCat) {
        result = result.filter(
          (i) =>
            i.category_id === selectedCategoryId ||
            (i.category_path && i.category_path.startsWith(selectedCat.name_path)) ||
            i.category === selectedCat.name ||
            i.category === selectedCat.name_path
        );
      }
    } else if (filters.category !== 'all') {
      result = result.filter((i) => i.category === filters.category);
    }

    if (filters.manufacturer !== 'all' && filters.manufacturer.trim() !== '') {
      result = result.filter(
        (i) => i.manufacturer && i.manufacturer.toLowerCase() === filters.manufacturer.toLowerCase()
      );
    }

    return searchCollection(result, searchQuery, CATALOG_SEARCH_EXTRACTORS);
  }, [items, categories, selectedCategoryId, filters, searchQuery]);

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
      <SubTabBar
        tabs={catalogTabs}
        activeTab={activeTab}
        onChange={handleTabChange}
      />

      {activeTab === 'categories' ? (
        <CategoriesView />
      ) : (
        <>
          <CatalogViewHeader
            totalCount={items.length}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            activeFilterCount={activeFilterCount}
            onOpenFilterDialog={() => setShowFilterDialog(true)}
            onOpenCreate={canManageCatalog ? () => setIsCreateModalOpen(true) : undefined}
            onOpenBatch={canManageCatalog ? () => setIsBatchModalOpen(true) : undefined}
            onRefresh={loadData}
            onNavigateCategories={() => handleTabChange('categories')}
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
            {t('catalog.allCategories')}
          </button>
          {categories.filter(c => c.level_depth <= 2).map((cat) => (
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
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedCategoryId === cat.id ? 'bg-emerald-700 text-white' : 'bg-surface text-slate-400'
                }`}>
                  {cat.item_count}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      <CatalogKpiGrid
        totalBlueprints={kpis.totalBlueprints}
        hardwareModels={kpis.hardwareModels}
        consumableParts={kpis.consumableParts}
        activeManufacturers={kpis.activeManufacturers}
      />

      <CatalogTable
        items={filteredItems}
        isLoading={isLoading}
        onSelectItem={(item) => setDetailItem(item)}
        onEditItem={canManageCatalog ? (item) => setEditingItem(item) : undefined}
        onOpenCreate={canManageCatalog ? () => setIsCreateModalOpen(true) : undefined}
      />

      <ItemDetailDrawer
        isOpen={Boolean(detailItem)}
        item={detailItem}
        onClose={() => setDetailItem(null)}
        onEdit={canManageCatalog ? (item) => setEditingItem(item) : undefined}
      />

      {showFilterDialog && (
        <CatalogFilterDialog
          isOpen={showFilterDialog}
          filters={filters}
          availableManufacturers={availableManufacturers}
          onClose={() => setShowFilterDialog(false)}
          onUpdateFilter={(k, v) => setFilters((p) => ({ ...p, [k]: v }))}
          onResetFilters={() => setFilters(DEFAULT_CATALOG_FILTERS)}
          matchCount={filteredItems.length}
          totalCount={items.length}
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
        </>
      )}
    </div>
  );
};
