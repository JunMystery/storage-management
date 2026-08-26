import React from 'react';
import { Order } from '../../types';

interface ProcurementOrdersTableProps {
  orders: Order[];
  onApprove: (id: string) => void;
  onReceive: (ord: Order) => void;
}

export const ProcurementOrdersTable: React.FC<ProcurementOrdersTableProps> = ({
  orders,
  onApprove,
  onReceive,
}) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-800/60 text-slate-400 uppercase text-[10px] tracking-wider font-semibold border-b border-slate-800">
            <tr>
              <th className="px-6 py-4">Order #</th>
              <th className="px-6 py-4">Type</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Line Items</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-slate-500">
                  No orders found
                </td>
              </tr>
            ) : (
              orders.map((ord) => (
                <tr key={ord.id} className="hover:bg-slate-800/30 transition">
                  <td className="px-6 py-4 font-mono font-medium text-slate-200">{ord.order_number}</td>
                  <td className="px-6 py-4">
                    <span className="text-xs uppercase text-slate-400">{ord.order_type}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        ord.status === 'completed'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : ord.status === 'approved'
                          ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}
                    >
                      {ord.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-400">{ord.items?.length || 0} line item(s)</td>
                  <td className="px-6 py-4 text-xs text-slate-400">{new Date(ord.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right space-x-2">
                    {ord.status === 'pending_approval' && (
                      <button
                        onClick={() => onApprove(ord.id)}
                        className="px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold transition"
                      >
                        Approve
                      </button>
                    )}
                    {ord.status !== 'completed' && (
                      <button
                        onClick={() => onReceive(ord)}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition"
                      >
                        Receive
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
