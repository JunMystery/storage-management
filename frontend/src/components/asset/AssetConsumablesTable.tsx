import React from 'react';
import { Item } from '../../types';

interface AssetConsumablesTableProps {
  items: Item[];
}

export const AssetConsumablesTable: React.FC<AssetConsumablesTableProps> = ({ items }) => {
  return (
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
            <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
              {item.total_on_hand} {item.unit_of_measure}
            </td>
            <td className="py-3.5 px-4 font-mono text-amber-400">
              {item.min_stock_alert} {item.unit_of_measure}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};
