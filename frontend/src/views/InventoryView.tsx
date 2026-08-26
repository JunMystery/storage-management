import React, { useEffect, useState } from 'react';
import { Boxes, Plus, Search, Filter, AlertTriangle, RefreshCw } from 'lucide-react';
import { Item } from '../types';
import { request } from '../lib/api';
import { CreateItemModal, AdjustStockModal } from '../components/InventoryModals';
import { InventoryKpiGrid } from '../components/inventory/InventoryKpiGrid';
import { InventoryTable } from '../components/inventory/InventoryTable';

export const InventoryView: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [lowStockOnly, setLowStockOnly] = useState<boolean>(false);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [selectedItemForAdjust, setSelectedItemForAdjust] = useState<Item | null>(null);

  const loadItems = async () => {
    setIsLoading(true);
    try {
      let url = '/api/v1/items';
      const params = new URLSearchParams();
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      if (lowStockOnly) params.append('low_stock', 'true');
      if (params.toString()) url += `?${params.toString()}`;

      const res = await request<Item[]>(url);
      setItems(res || []);
    } catch (err) {
      console.error('Failed to load inventory items:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, [selectedCategory, lowStockOnly]);

  const filteredItems = items.filter((item) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return item.sku.toLowerCase().includes(q) || item.name.toLowerCase().includes(q);
  });

  const totalSKUs = items.length;
  const totalUnits = items.reduce((acc, i) => acc + i.total_on_hand, 0);
  const lowStockCount = items.filter((i) => i.total_on_hand <= i.min_stock_alert && i.total_on_hand > 0).length;
  const outOfStockCount = items.filter((i) => i.total_on_hand <= 0).length;

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-wide flex items-center space-x-2.5">
            <Boxes className="w-6 h-6 text-emerald-400" />
            <span>Stock Inventory & Consumables</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track bulk parts, transceivers, patch cables, cold spares, and storage consumable balances.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={loadItems}
            title="Refresh list"
            className="p-2 rounded-lg bg-surface border border-border text-slate-400 hover:text-white hover:bg-surface-elevated transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-900/30 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Register SKU</span>
          </button>
        </div>
      </div>

      <InventoryKpiGrid
        totalSKUs={totalSKUs}
        totalUnits={totalUnits}
        lowStockCount={lowStockCount}
        outOfStockCount={outOfStockCount}
      />

      {/* Filter Bar */}
      <div className="bg-surface border border-border rounded-xl p-4 shadow-md flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by SKU code or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-elevated border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="flex items-center space-x-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-surface-elevated border border-border rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="all">All Categories</option>
              <option value="Transceivers">Transceivers</option>
              <option value="Fiber Optics">Fiber Optics</option>
              <option value="Copper Cables">Copper Cables</option>
              <option value="Storage Drives">Storage Drives</option>
              <option value="Hardware Mounting">Hardware Mounting</option>
              <option value="Power & PDU">Power & PDU</option>
              <option value="Consumables">General Consumables</option>
            </select>
          </div>

          <button
            onClick={() => setLowStockOnly(!lowStockOnly)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all flex items-center space-x-1.5 ${
              lowStockOnly
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                : 'bg-surface-elevated text-slate-400 border-border hover:text-white'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Low Stock Only</span>
          </button>
        </div>
      </div>

      <InventoryTable
        items={filteredItems}
        isLoading={isLoading}
        onAdjustItem={(item) => setSelectedItemForAdjust(item)}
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
