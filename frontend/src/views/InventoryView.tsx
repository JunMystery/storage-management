import React, { useEffect, useState } from 'react';
import { Boxes, Plus, Search, Filter, AlertTriangle, ArrowUpDown, RefreshCw, Package } from 'lucide-react';
import { Item } from '../types';
import { request } from '../lib/api';
import { CreateItemModal, AdjustStockModal } from '../components/InventoryModals';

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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface border border-border rounded-xl p-4 shadow-md">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total SKUs</div>
          <div className="text-2xl font-extrabold text-white mt-2 font-mono">{totalSKUs}</div>
          <span className="text-[11px] text-slate-400 block mt-1">Active consumable catalog</span>
        </div>

        <div className="bg-surface border border-border rounded-xl p-4 shadow-md">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Units On Hand</div>
          <div className="text-2xl font-extrabold text-white mt-2 font-mono">{totalUnits}</div>
          <span className="text-[11px] text-emerald-400 block mt-1">Across all depots & rooms</span>
        </div>

        <div className="bg-surface border border-border rounded-xl p-4 shadow-md">
          <div className="text-xs text-amber-400 font-semibold uppercase tracking-wider flex items-center space-x-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Low Stock Alerts</span>
          </div>
          <div className="text-2xl font-extrabold text-amber-400 mt-2 font-mono">{lowStockCount}</div>
          <span className="text-[11px] text-amber-400/80 block mt-1">At or below reorder threshold</span>
        </div>

        <div className="bg-surface border border-border rounded-xl p-4 shadow-md">
          <div className="text-xs text-rose-400 font-semibold uppercase tracking-wider">Out of Stock</div>
          <div className="text-2xl font-extrabold text-rose-400 mt-2 font-mono">{outOfStockCount}</div>
          <span className="text-[11px] text-rose-400/80 block mt-1">Immediate restock required</span>
        </div>
      </div>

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

      {/* Inventory Items Table */}
      <div className="bg-surface border border-border rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-elevated/80 border-b border-border text-slate-400 font-semibold uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">SKU & Item Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Stock Gauge</th>
                <th className="px-4 py-3">On Hand</th>
                <th className="px-4 py-3">Thresholds</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-slate-300">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400">
                    <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    Loading inventory catalog...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400">
                    <Package className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No consumable items found matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const maxCap = item.max_stock_level > 0 ? item.max_stock_level : 100;
                  const pct = Math.min(100, Math.round((item.total_on_hand / maxCap) * 100));
                  const isLow = item.total_on_hand <= item.min_stock_alert && item.total_on_hand > 0;
                  const isOut = item.total_on_hand <= 0;

                  return (
                    <tr key={item.id} className="hover:bg-surface-elevated/40 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="font-mono font-bold text-emerald-400 text-sm">{item.sku}</div>
                        <div className="text-white font-medium mt-0.5">{item.name}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 font-medium border border-border text-[11px]">
                          {item.category || 'General'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 min-w-[160px]">
                        <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                          <span className={isOut ? 'text-rose-400 font-bold' : isLow ? 'text-amber-400 font-bold' : 'text-slate-300'}>
                            {item.total_on_hand} / {maxCap} {item.unit_of_measure}
                          </span>
                          <span className="text-slate-400">{pct}%</span>
                        </div>
                        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isOut ? 'bg-rose-500' : isLow ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono">
                        <span className="text-sm font-bold text-white">{item.total_on_hand}</span>
                        <span className="text-xs text-slate-400 ml-1">{item.unit_of_measure}</span>
                        {item.total_reserved > 0 && (
                          <div className="text-[10px] text-sky-400 font-sans mt-0.5">
                            ({item.total_reserved} reserved)
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-[11px] text-slate-400">
                        <div>Min: <span className="text-amber-400 font-mono">{item.min_stock_alert}</span></div>
                        <div>Max: <span className="text-slate-300 font-mono">{item.max_stock_level}</span></div>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          onClick={() => setSelectedItemForAdjust(item)}
                          className="px-3 py-1.5 rounded-lg bg-surface-elevated hover:bg-emerald-500/10 border border-border hover:border-emerald-500/30 text-emerald-400 text-xs font-semibold transition-all"
                        >
                          <ArrowUpDown className="w-3 h-3 inline mr-1" />
                          Adjust
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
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
