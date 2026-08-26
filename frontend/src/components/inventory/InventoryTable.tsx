import React from 'react';
import { Item } from '../../types';
import { usePagination } from '../../hooks/usePagination';
import { Pagination } from '../common/Pagination';
import { Package, ArrowUpDown } from 'lucide-react';

interface InventoryTableProps {
  items: Item[];
  isLoading: boolean;
  onAdjustItem: (item: Item) => void;
  onSelectItem?: (item: Item) => void;
}

export const InventoryTable: React.FC<InventoryTableProps> = ({
  items,
  isLoading,
  onAdjustItem,
  onSelectItem,
}) => {
  const {
    paginatedItems,
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    pageSize,
    goToPage,
    setPageSize,
  } = usePagination(items, { initialPageSize: 20 });

  return (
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
            ) : totalItems === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12 text-slate-400">
                  <Package className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  No consumable items found matching the selected filters.
                </td>
              </tr>
            ) : (
              paginatedItems.map((item) => {
                const maxCap = item.max_stock_level > 0 ? item.max_stock_level : 100;
                const pct = Math.min(100, Math.round((item.total_on_hand / maxCap) * 100));
                const isLow = item.total_on_hand <= item.min_stock_alert && item.total_on_hand > 0;
                const isOut = item.total_on_hand <= 0;

                return (
                  <tr
                    key={item.id}
                    onClick={() => onSelectItem?.(item)}
                    className="hover:bg-surface-elevated/60 transition-colors cursor-pointer group"
                  >
                    <td className="px-4 py-3.5">
                      <div className="font-mono font-bold text-emerald-400 text-sm group-hover:underline">{item.sku}</div>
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
                        onClick={(e) => {
                          e.stopPropagation();
                          onAdjustItem(item);
                        }}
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

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        pageSize={pageSize}
        onPageChange={goToPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
};
