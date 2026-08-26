import React, { useState, useEffect, useMemo } from 'react';
import { Asset, Item, Location } from '../types';
import { request, api } from '../lib/api';
import { searchCollection } from '../lib/searchEngine';
import { useAppNavigation } from '../context/NavigationContext';
import { useEntityDetail } from '../components/details/useEntityDetail';
import { BatchDeviceModal } from '../components/BatchDeviceModal';
import { MountAssetModal } from '../components/MountAssetModal';
import { RelocateAssetModal } from '../components/RelocateAssetModal';
import { POInboundAssetModal } from '../components/procurement/POInboundAssetModal';
import { AssetSerializedTable } from '../components/asset/AssetSerializedTable';
import { AssetConsumablesTable } from '../components/asset/AssetConsumablesTable';
import { AssetFormView } from './details/AssetFormView';
import { AssetDetailView } from './details/AssetDetailView';
import {
  AssetFilterDialog,
  AssetFilterState,
  DEFAULT_ASSET_FILTERS,
  countActiveAssetFilters,
} from '../components/asset/AssetFilterDialog';
import { Search, Server, Layers, FileSpreadsheet, Filter, Box } from 'lucide-react';

const ASSET_EXTRACTORS = [
  (a: Asset) => [
    a.asset_tag, a.serial_number, a.manufacturer, a.model_name,
    a.device_type, a.primary_ip, a.primary_mac, a.mgmt_ip, a.notes,
  ],
];

export const AssetsView: React.FC = () => {
  const { consumePendingFilters } = useAppNavigation();
  const { registerNavigationHandlers } = useEntityDetail();
  const [activeTab, setActiveTab] = useState<'serialized' | 'consumables'>('serialized');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filter dialog & form state
  const [showFilterDialog, setShowFilterDialog] = useState<boolean>(false);
  const [filters, setFilters] = useState<AssetFilterState>(DEFAULT_ASSET_FILTERS);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);

  // Auxiliary modals
  const [showBatchModal, setShowBatchModal] = useState<boolean>(false);
  const [showMountModal, setShowMountModal] = useState<boolean>(false);
  const [showRelocateModal, setShowRelocateModal] = useState<boolean>(false);
  const [showPOInboundModal, setShowPOInboundModal] = useState<boolean>(false);
  const [modalAssetTarget, setModalAssetTarget] = useState<Asset | null>(null);

  useEffect(() => {
    const pending = consumePendingFilters();
    if (pending) {
      if (pending.assetFilters) setFilters((prev) => ({ ...prev, ...pending.assetFilters }));
      if (pending.searchQuery !== undefined) setSearchQuery(pending.searchQuery);
      if (pending.activeTab === 'serialized' || pending.activeTab === 'consumables') setActiveTab(pending.activeTab);
    }
  }, [consumePendingFilters]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [locRes, assetsRes, itemsRes] = await Promise.all([
        request<Location[]>('/api/v1/locations/tree'),
        request<Asset[]>('/api/v1/assets'),
        request<Item[]>('/api/v1/items'),
      ]);
      const assetList = assetsRes || [];
      setLocations(locRes || []);
      setAssets(assetList);
      setItems(itemsRes || []);

      if (selectedAsset) {
        const updated = assetList.find((a) => a.id === selectedAsset.id);
        if (updated) setSelectedAsset(updated);
      }
    } catch (err) {
      console.error('Failed to load assets:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    registerNavigationHandlers({
      onNavigateToFullAsset: (assetId: string) => {
        const target = assets.find((a) => a.id === assetId || a.asset_tag === assetId);
        if (target) {
          setSelectedAsset(target);
        } else {
          request<Asset>('/api/v1/assets/' + assetId)
            .then((a) => a && setSelectedAsset(a))
            .catch(() => {});
        }
      },
    });
  }, [assets, registerNavigationHandlers]);

  const handleUpdateFilter = (key: keyof AssetFilterState, val: string) => {
    setFilters((prev) => ({ ...prev, [key]: val }));
  };

  const filteredAssets = useMemo(() => {
    let result = assets;
    if (filters.deviceType !== 'all') result = result.filter((a) => a.device_type === filters.deviceType);
    if (filters.status !== 'all') result = result.filter((a) => a.status === filters.status);
    if (filters.locationId) result = result.filter((a) => a.location_id === filters.locationId);
    if (filters.formFactorU !== 'all') {
      const u = Number(filters.formFactorU);
      result = result.filter((a) => (u >= 8 ? a.form_factor_u >= 8 : a.form_factor_u === u));
    }
    if (filters.manufacturer.trim()) {
      const m = filters.manufacturer.toLowerCase();
      result = result.filter((a) => a.manufacturer?.toLowerCase().includes(m));
    }
    return searchCollection(result, searchQuery, ASSET_EXTRACTORS);
  }, [assets, filters, searchQuery]);

  const activeFilterCount = countActiveAssetFilters(filters);

  const handleDeleteAsset = async (id: string, tag: string) => {
    if (!window.confirm(`Are you sure you want to delete hardware device ${tag}?`)) return;
    try {
      await api.deleteAsset(id);
      if (selectedAsset?.id === id) setSelectedAsset(null);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete asset');
    }
  };

  const openMount = (asset: Asset) => { setModalAssetTarget(asset); setShowMountModal(true); };
  const openRelocate = (asset: Asset) => { setModalAssetTarget(asset); setShowRelocateModal(true); };
  const openEdit = (asset: Asset) => { setEditingAsset(asset); setIsFormOpen(true); };

  if (isFormOpen) {
    return (
      <AssetFormView
        initialAsset={editingAsset}
        locationsList={locations}
        onBack={() => { setIsFormOpen(false); setEditingAsset(null); }}
        onSuccess={loadData}
      />
    );
  }

  if (selectedAsset) {
    return (
      <div className="space-y-3.5">
        <AssetDetailView
          asset={selectedAsset}
          onBack={() => setSelectedAsset(null)}
          onEdit={openEdit}
          onMount={openMount}
          onRelocate={openRelocate}
          onDelete={handleDeleteAsset}
        />
        {showMountModal && (
          <MountAssetModal initialAsset={modalAssetTarget} locationsList={locations} onClose={() => { setShowMountModal(false); setModalAssetTarget(null); }} onSuccess={loadData} />
        )}
        {showRelocateModal && (
          <RelocateAssetModal initialAsset={modalAssetTarget} locationsList={locations} onClose={() => { setShowRelocateModal(false); setModalAssetTarget(null); }} onSuccess={loadData} />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
        <div className="flex items-center space-x-2 bg-surface p-1 rounded-xl border border-border">
          <button
            onClick={() => setActiveTab('serialized')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'serialized' ? 'bg-emerald-500 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Server className="w-4 h-4" />
            <span>Serialized IT Hardware ({filteredAssets.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('consumables')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'consumables' ? 'bg-emerald-500 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Bulk Consumables & Parts ({items.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          {activeTab === 'serialized' && (
            <>
              <button
                onClick={() => setShowFilterDialog(true)}
                className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-xl text-xs font-semibold shadow transition ${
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

              <button
                onClick={() => setShowBatchModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold shadow transition"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Batch CSV
              </button>
              <button
                onClick={() => setShowPOInboundModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-900/20 transition active:scale-95"
              >
                <Box className="w-4 h-4" /> PO Inbound (Multi-SN)
              </button>
            </>
          )}

          <div className="relative w-64">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tag, serial, model, IP, MAC..."
              className="w-full bg-surface border border-border rounded-xl pl-9 pr-3.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
        </div>
      </div>

      <div className="bg-surface rounded-xl border border-border shadow-lg overflow-hidden">
        {activeTab === 'serialized' ? (
          <AssetSerializedTable
            assets={filteredAssets}
            isLoading={isLoading}
            onOpenMount={openMount}
            onOpenRelocate={openRelocate}
            onEditAsset={openEdit}
            onDeleteAsset={handleDeleteAsset}
            onInspectAsset={(a) => setSelectedAsset(a)}
          />
        ) : (
          <AssetConsumablesTable items={items} />
        )}
      </div>

      <AssetFilterDialog
        isOpen={showFilterDialog}
        onClose={() => setShowFilterDialog(false)}
        filters={filters}
        onUpdateFilter={handleUpdateFilter}
        onResetFilters={() => setFilters(DEFAULT_ASSET_FILTERS)}
        locationsList={locations}
      />

      {showPOInboundModal && (
        <POInboundAssetModal
          isOpen={true}
          onClose={() => setShowPOInboundModal(false)}
          onSuccess={loadData}
        />
      )}
      {showBatchModal && (
        <BatchDeviceModal locationsList={locations} onClose={() => setShowBatchModal(false)} onSuccess={loadData} />
      )}
      {showMountModal && (
        <MountAssetModal initialAsset={modalAssetTarget} locationsList={locations} onClose={() => { setShowMountModal(false); setModalAssetTarget(null); }} onSuccess={loadData} />
      )}
      {showRelocateModal && (
        <RelocateAssetModal initialAsset={modalAssetTarget} locationsList={locations} onClose={() => { setShowRelocateModal(false); setModalAssetTarget(null); }} onSuccess={loadData} />
      )}
    </div>
  );
};
