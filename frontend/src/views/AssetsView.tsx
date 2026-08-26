import React, { useState, useEffect } from 'react';
import { Asset, Item, Location } from '../types';
import { request, api } from '../lib/api';
import { AssetDetailDrawer } from '../components/AssetDetailDrawer';
import { AssetModal } from '../components/AssetModal';
import { BatchDeviceModal } from '../components/BatchDeviceModal';
import { MountAssetModal } from '../components/MountAssetModal';
import { RelocateAssetModal } from '../components/RelocateAssetModal';
import { AssetSerializedTable } from '../components/asset/AssetSerializedTable';
import { AssetConsumablesTable } from '../components/asset/AssetConsumablesTable';
import { Search, Server, Layers, Plus, FileSpreadsheet } from 'lucide-react';

export const AssetsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'serialized' | 'consumables'>('serialized');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modals state
  const [showAssetModal, setShowAssetModal] = useState<boolean>(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [showBatchModal, setShowBatchModal] = useState<boolean>(false);
  const [showMountModal, setShowMountModal] = useState<boolean>(false);
  const [showRelocateModal, setShowRelocateModal] = useState<boolean>(false);
  const [modalAssetTarget, setModalAssetTarget] = useState<Asset | null>(null);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [locRes] = await Promise.all([request<Location[]>('/api/v1/locations/tree')]);
      setLocations(locRes || []);

      if (activeTab === 'serialized') {
        const queryParam = searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : '';
        const res = await request<Asset[]>(`/api/v1/assets${queryParam}`);
        setAssets(res || []);
      } else {
        const res = await request<Item[]>('/api/v1/items');
        setItems(res || []);
      }
    } catch (err) {
      console.error('Failed to load assets:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab, searchQuery]);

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

  const openMount = (asset: Asset) => {
    setModalAssetTarget(asset);
    setShowMountModal(true);
  };

  const openRelocate = (asset: Asset) => {
    setModalAssetTarget(asset);
    setShowRelocateModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center space-x-2 bg-surface p-1 rounded-xl border border-border">
          <button
            onClick={() => setActiveTab('serialized')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'serialized' ? 'bg-emerald-500 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Server className="w-4 h-4" />
            <span>Serialized IT Hardware ({assets.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('consumables')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'consumables' ? 'bg-emerald-500 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Bulk Consumables & Parts ({items.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === 'serialized' && (
            <>
              <button
                onClick={() => setShowBatchModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold shadow transition"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Batch CSV
              </button>
              <button
                onClick={() => { setEditingAsset(null); setShowAssetModal(true); }}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-900/20 transition"
              >
                <Plus className="w-4 h-4" /> Add Device
              </button>
            </>
          )}

          <div className="relative w-64">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tag, serial, model, IP..."
              className="w-full bg-surface border border-border rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Data Grid */}
      <div className="bg-surface rounded-xl border border-border shadow-lg overflow-hidden">
        {activeTab === 'serialized' ? (
          <AssetSerializedTable
            assets={assets}
            isLoading={isLoading}
            onOpenMount={openMount}
            onOpenRelocate={openRelocate}
            onEditAsset={(a) => { setEditingAsset(a); setShowAssetModal(true); }}
            onDeleteAsset={handleDeleteAsset}
            onInspectAsset={(a) => setSelectedAsset(a)}
          />
        ) : (
          <AssetConsumablesTable items={items} />
        )}
      </div>

      <AssetDetailDrawer
        asset={selectedAsset}
        onClose={() => setSelectedAsset(null)}
        onEdit={(a) => { setEditingAsset(a); setShowAssetModal(true); }}
        onMount={(a) => openMount(a)}
        onRelocate={(a) => openRelocate(a)}
        onDelete={(id) => selectedAsset && handleDeleteAsset(id, selectedAsset.asset_tag)}
      />

      {showAssetModal && (
        <AssetModal initialAsset={editingAsset} locationsList={locations} onClose={() => setShowAssetModal(false)} onSuccess={loadData} />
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
