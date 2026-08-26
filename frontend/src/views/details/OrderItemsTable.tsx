import React from 'react';
import { OrderItem } from '../../types';
import { SKUChip } from '../../components/details/SKUChip';
import { Package } from 'lucide-react';

interface OrderItemsTableProps {
  items?: OrderItem[];
}

export const OrderItemsTable: React.FC<OrderItemsTableProps> = ({ items = [] }) => {
  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm space-y-0">
      <div className="p-4 border-b border-border bg-surface-elevated/40 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Package className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-white uppercase tracking-wider">
            Order Line Items & Fulfillment Progress
          </span>
        </div>
        <span className="text-[11px] text-slate-400 font-mono">
          {items.length} line item(s)
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-elevated/60 text-slate-400 uppercase text-[10px] tracking-wider border-b border-border font-semibold">
            <tr>
              <th className="py-2.5 px-4">Item / SKU</th>
              <th className="py-2.5 px-4">Item Description</th>
              <th className="py-2.5 px-4">Fulfillment Progress</th>
              <th className="py-2.5 px-4 text-right">Unit Price</th>
              <th className="py-2.5 px-4 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-slate-300">
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500 italic">
                  No line items attached to this order.
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const req = item.quantity_requested || 1;
                const ful = item.quantity_fulfilled || 0;
                const pct = Math.min(100, Math.round((ful / req) * 100));

                return (
                  <tr key={item.id} className="hover:bg-surface-elevated/40 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium whitespace-nowrap">
                      {item.item_sku ? <SKUChip itemOrSku={item.item_sku} /> : <span>-</span>}
                    </td>
                    <td className="py-3 px-4 text-slate-200 font-medium">
                      {item.item_name || 'Consumable SKU Item'}
                    </td>
                    <td className="py-3 px-4 min-w-[180px]">
                      <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                        <span className="text-slate-300">
                          {ful} / {req} pcs
                        </span>
                        <span className={pct === 100 ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                          {pct}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className={'h-full rounded-full transition-all ' + (
                            pct === 100 ? 'bg-emerald-500' : pct > 0 ? 'bg-sky-500' : 'bg-slate-700'
                          )}
                          style={{ width: pct + '%' }}
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-300">
                      {'$' + (item.unit_price?.toFixed(2) || '0.00')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                      {'$' + (item.subtotal || item.unit_price * ful || 0).toFixed(2)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
