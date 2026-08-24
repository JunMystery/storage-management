import React, { useState, useEffect } from 'react';
import { Asset, Item, Location } from '../types';
import { request, api } from '../lib/api';
import { AssetDetailDrawer } from '../components/AssetDetailDrawer';
import { AssetModal } from '../components/AssetModal';
import { BatchDeviceModal } from '../components/BatchDeviceModal';
import { Search, Server, Layers, Plus, FileSpreadsheet, Edit2, Trash2 } from 'lucide-react';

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

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [locRes] = await Promise.all([
        request<Location[]>('/api/v1/locations/tree'),
      ]);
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
    if (!window.confirm(`Are you sure you want to delete hardware device ${tag}?`)) {
      return;
    }
    try {
      await api.deleteAsset(id);
      if (selectedAsset?.id === id) {
        setSelectedAsset(null);
      }
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete asset');
    }
  };

  const openAddModal = () => {
    setEditingAsset(null);
    setShowAssetModal(true);
  };

  const openEditModal = (asset: Asset) => {
    setEditingAsset(asset);
    setShowAssetModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center space-x-2 bg-surface p-1 rounded-xl border border-border">
          <button
            onClick={() => setActiveTab('serialized')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'serialized'
                ? 'bg-emerald-500 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Server className="w-4 h-4" />
            <span>Serialized IT Hardware ({assets.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('consumables')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'consumables'
                ? 'bg-emerald-500 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Bulk Consumables & Parts ({items.length})</span>
          </button>
        </div>

        {/* Action Buttons & Search */}
        <div className="flex items-center gap-3">
          {activeTab === 'serialized' && (
            <>
              <button
                onClick={() => setShowBatchModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold shadow transition"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Batch CSV / Table Import
              </button>
              <button
                onClick={openAddModal}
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
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-elevated text-slate-400 font-semibold border-b border-border uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Asset Tag</th>
                <th className="py-3 px-4">Model & Make</th>
                <th className="py-3 px-4">Type / Height</th>
                <th className="py-3 px-4">Primary IP</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">Loading assets...</td>
                </tr>
              ) : assets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 space-y-2">
                    <p>No assets matching query.</p>
                    <button
                      onClick={openAddModal}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold"
                    >
                      + Register First Device
                    </button>
                  </td>
                </tr>
              ) : (
                assets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-surface-elevated/50 transition-colors group">
                    <td className="py-3.5 px-4 font-mono font-bold text-white">{asset.asset_tag}</td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-white block">{asset.manufacturer} {asset.model_name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">SN: {asset.serial_number}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 capitalize">{asset.device_type} ({asset.form_factor_u}U)</td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">{asset.primary_ip || '—'}</td>
                    <td className="py-3.5 px-4">
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        {asset.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(asset)}
                        title="Edit Device"
                        className="p-1 text-slate-400 hover:text-sky-400"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteAsset(asset.id, asset.asset_tag)}
                        title="Delete Device"
                        className="p-1 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setSelectedAsset(asset)}
                        className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 ml-1"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-elevated text-slate-400 font-semibold border-b border-border uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">SKU Code</th>
                <th className="py-3 px-4">Item Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Total On Hand</th>
                <th className="py-3 px-4">Min Stock Alert</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-surface-elevated/50 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-white">{item.sku}</td>
                  <td className="py-3.5 px-4 text-white font-semibold">{item.name}</td>
                  <td className="py-3.5 px-4 text-slate-300 capitalize">{item.category}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">{item.total_on_hand} {item.unit_of_measure}</td>
                  <td className="py-3.5 px-4 font-mono text-amber-400">{item.min_stock_alert} {item.unit_of_measure}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Asset Detail Drawer */}
      <AssetDetailDrawer
        asset={selectedAsset}
        onClose={() => setSelectedAsset(null)}
        onEdit={(a) => openEditModal(a)}
        onDelete={(id) => selectedAsset && handleDeleteAsset(id, selectedAsset.asset_tag)}
      />

      {/* Single Device Modal */}
      {showAssetModal && (
        <AssetModal
          initialAsset={editingAsset}
          locationsList={locations}
          onClose={() => setShowAssetModal(false)}
          onSuccess={loadData}
        />
      )}

      {/* Batch Device Importer Modal */}
      {showBatchModal && (
        <BatchDeviceModal
          locationsList={locations}
          onClose={() => setShowBatchModal(false)}
          onSuccess={loadData}
        />
      )}
    </div>
  );
};
