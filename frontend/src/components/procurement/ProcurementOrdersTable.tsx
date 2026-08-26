import React from 'react';
import { Order } from '../../types';
import { usePagination } from '../../hooks/usePagination';
import { Pagination } from '../common/Pagination';
import { StatusBadge } from '../common/StatusBadge';
import { Eye, CheckCircle, PackageCheck } from 'lucide-react';

interface ProcurementOrdersTableProps {
  orders: Order[];
  onApprove: (id: string) => void;
  onReceive: (ord: Order) => void;
  onSelectOrder?: (ord: Order) => void;
}

export const ProcurementOrdersTable: React.FC<ProcurementOrdersTableProps> = ({
  orders,
  onApprove,
  onReceive,
  onSelectOrder,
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
  } = usePagination(orders, { initialPageSize: 20 });

  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-lg">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-surface-elevated/80 text-slate-400 uppercase text-[10px] tracking-wider font-semibold border-b border-border">
            <tr>
              <th className="px-5 py-3.5">Order #</th>
              <th className="px-5 py-3.5">Type</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Line Items</th>
              <th className="px-5 py-3.5">Created Date</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-slate-200">
            {totalItems === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-slate-500 italic">
                  No purchase or dispatch orders found.
                </td>
              </tr>
            ) : (
              paginatedItems.map((ord) => (
                <tr
                  key={ord.id}
                  onClick={() => onSelectOrder?.(ord)}
                  className="hover:bg-surface-elevated/60 transition-colors cursor-pointer group"
                >
                  <td className="px-5 py-3.5 font-mono font-bold text-white group-hover:text-sky-400 transition-colors">
                    {ord.order_number}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={ord.order_type} size="sm" />
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={ord.status} size="sm" />
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-300 font-mono">
                    {ord.items?.length || 0} line item(s)
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-400">
                    {new Date(ord.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-2">
                    {ord.status === 'pending_approval' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onApprove(ord.id);
                        }}
                        className="px-2.5 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
                      >
                        <CheckCircle className="w-3.5 h-3.5 inline mr-1" />
                        Approve
                      </button>
                    )}
                    {ord.status !== 'completed' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onReceive(ord);
                        }}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-sm shadow-emerald-900/30 transition-all"
                      >
                        <PackageCheck className="w-3.5 h-3.5 inline mr-1" />
                        Receive
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectOrder?.(ord);
                      }}
                      className="p-1 rounded-lg bg-surface-elevated hover:bg-surface border border-border text-slate-400 hover:text-white transition-colors"
                      title="View Full Order Details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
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
