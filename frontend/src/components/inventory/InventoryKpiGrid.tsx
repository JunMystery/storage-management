import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface InventoryKpiGridProps {
  totalSKUs: number;
  totalUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
}

export const InventoryKpiGrid: React.FC<InventoryKpiGridProps> = ({
  totalSKUs,
  totalUnits,
  lowStockCount,
  outOfStockCount,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <div className="bg-surface border border-border rounded-xl p-3.5 shadow-md">
        <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total SKUs</div>
        <div className="text-2xl font-extrabold text-white mt-1.5 font-mono">{totalSKUs}</div>
        <span className="text-[11px] text-slate-400 block mt-1">Active consumable catalog</span>
      </div>

      <div className="bg-surface border border-border rounded-xl p-3.5 shadow-md">
        <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Units On Hand</div>
        <div className="text-2xl font-extrabold text-white mt-1.5 font-mono">{totalUnits}</div>
        <span className="text-[11px] text-emerald-400 block mt-1">Across all depots & rooms</span>
      </div>

      <div className="bg-surface border border-border rounded-xl p-3.5 shadow-md">
        <div className="text-xs text-amber-400 font-semibold uppercase tracking-wider flex items-center space-x-1.5">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Low Stock Alerts</span>
        </div>
        <div className="text-2xl font-extrabold text-amber-400 mt-1.5 font-mono">{lowStockCount}</div>
        <span className="text-[11px] text-amber-400/80 block mt-1">At or below reorder threshold</span>
      </div>

      <div className="bg-surface border border-border rounded-xl p-3.5 shadow-md">
        <div className="text-xs text-rose-400 font-semibold uppercase tracking-wider">Out of Stock</div>
        <div className="text-2xl font-extrabold text-rose-400 mt-1.5 font-mono">{outOfStockCount}</div>
        <span className="text-[11px] text-rose-400/80 block mt-1">Immediate restock required</span>
      </div>
    </div>
  );
};
