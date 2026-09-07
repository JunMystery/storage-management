import React, { useEffect, useState, useMemo } from 'react';
import { Search, Filter } from 'lucide-react';
import { Item, Location } from '../types';
import { request } from '../lib/api';
import { searchCollection } from '../lib/searchEngine';
import { useAppNavigation } from '../context/NavigationContext';
import { CreateCatalogItemModal, AdjustStockModal } from '../components/InventoryModals';
import { IssueConsumableModal } from '../components/inventory/IssueConsumableModal';
import { IntakeConsumableModal } from '../components/inventory/IntakeConsumableModal';
import { BatchConsumableModal } from '../components/inventory/BatchConsumableModal';
import { InventoryViewHeader } from '../components/inventory/InventoryViewHeader';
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
import { useI18n } from '../i18n/useI18n';

const INVENTORY_SEARCH_EXTRACTORS = [
  (i: Item) => [i.sku, i.name, i.category, i.unit_of_measure],
];

export const InventoryView: React.FC = () => {
  const { t } = useI18n();
  const { consumePendingFilters } = useAppNavigation();
  const [items, setItems] = useState<Item[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Filter dialog state
  const [showFilterDialog, setShowFilterDialog] = useState<boolean>(false);
  const [filters, setFilters] = useState<InventoryFilterState>(DEFAULT_INVENTORY_FILTERS);

  // Workflow Modal States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [showBatchModal, setShowBatchModal] = useState<boolean>(false);
  const [showIntakeModal, setShowIntakeModal] = useState<boolean>(false);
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
      const [itemsRes, locsRes] = await Promise.all([
        request<Item[]>('/api/v1/items'),
        request<Location[]>('/api/v1/locations/tree'),
      ]);
      const list = itemsRes || [];
      setItems(list);
      setLocations(locsRes || []);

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

  const filteredItems = useMemo(() => {
    let result = items;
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
    return searchCollection(result, searchQuery, INVENTORY_SEARCH_EXTRACTORS);
  }, [items, filters, searchQuery]);

  const activeFilterCount = countActiveInventoryFilters(filters);

  const kpis = useMemo(() => {
    const totalSKUs = items.length;
    const totalUnits = items.reduce((acc, i) => acc + i.total_on_hand, 0);
    const lowStockCount = items.filter((i) => i.total_on_hand <= i.min_stock_alert && i.total_on_hand > 0).length;
    const outOfStockCount = items.filter((i) => i.total_on_hand <= 0).length;
    return { totalSKUs, totalUnits, lowStockCount, outOfStockCount };
  }, [items]);

  if (selectedItemForDetail) {
    return (
      <ItemDetailView
        item={selectedItemForDetail}
        onBack={() => setSelectedItemForDetail(null)}
        onAdjustStock={(itm) => {
          setActiveItemTarget(itm);
          setShowAdjustModal(true);
        }}
        onIssueStock={(itm) => {
          setActiveItemTarget(itm);
          setShowIssueModal(true);
        }}
        onIntakeStock={(itm) => {
          setActiveItemTarget(itm);
          setShowIntakeModal(true);
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <InventoryViewHeader
        itemCount={items.length}
        onOpenIntake={() => {
          setActiveItemTarget(null);
          setShowIntakeModal(true);
        }}
        onOpenIssue={() => {
          setActiveItemTarget(null);
          setShowIssueModal(true);
        }}
        onOpenBatch={() => setShowBatchModal(true)}
        onOpenCreate={() => setIsCreateModalOpen(true)}
        onRefresh={loadData}
      />

      <InventoryKpiGrid
        totalSKUs={kpis.totalSKUs}
        totalUnits={kpis.totalUnits}
        lowStockCount={kpis.lowStockCount}
        outOfStockCount={kpis.outOfStockCount}
      />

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

        <button
          onClick={() => setShowFilterDialog(true)}
          className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-xl text-xs font-semibold shadow transition ${
            activeFilterCount > 0
              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 hover:bg-emerald-500/30'
              : 'bg-surface-elevated hover:bg-surface text-foreground border-border'
          }`}
        >
          <Filter className="w-4 h-4 text-emerald-400" />
          <span>{t('core.common.filter')}</span>
          {activeFilterCount > 0 && (
            <span className="px-1.5 py-0.2 bg-emerald-500 text-slate-950 font-bold rounded-full text-[10px]">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      <InventoryTable
        items={filteredItems}
        isLoading={isLoading}
        onSelectItem={(item) => setSelectedItemForDetail(item)}
        onIntakeItem={(item) => {
          setActiveItemTarget(item);
          setShowIntakeModal(true);
        }}
        onIssueItem={(item) => {
          setActiveItemTarget(item);
          setShowIssueModal(true);
        }}
        onAdjustItem={(item) => {
          setActiveItemTarget(item);
          setShowAdjustModal(true);
        }}
      />

      {showFilterDialog && (
        <InventoryFilterDialog
          isOpen={showFilterDialog}
          filters={filters}
          onClose={() => setShowFilterDialog(false)}
          onUpdateFilter={(k, v) => setFilters((p) => ({ ...p, [k]: v }))}
          onResetFilters={() => setFilters(DEFAULT_INVENTORY_FILTERS)}
        />
      )}

      {isCreateModalOpen && (
        <CreateCatalogItemModal
          isOpen={isCreateModalOpen}
          initialType="consumable"
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={loadData}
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
    </div>
  );
};
