import React from 'react';
import { Invoice } from '../../types';
import { usePagination } from '../../hooks/usePagination';
import { Pagination } from '../common/Pagination';

interface ProcurementInvoicesTableProps {
  invoices: Invoice[];
}

export const ProcurementInvoicesTable: React.FC<ProcurementInvoicesTableProps> = ({ invoices }) => {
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
  } = usePagination(invoices, { initialPageSize: 20 });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-800/60 text-slate-400 uppercase text-[10px] tracking-wider font-semibold border-b border-slate-800">
            <tr>
              <th className="px-6 py-4">Invoice #</th>
              <th className="px-6 py-4">Entity</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4">Payment</th>
              <th className="px-6 py-4">Issue Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {totalItems === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-slate-500">
                  No invoices recorded
                </td>
              </tr>
            ) : (
              paginatedItems.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-800/30 transition">
                  <td className="px-6 py-4 font-mono font-medium text-slate-200">{inv.invoice_number}</td>
                  <td className="px-6 py-4 text-slate-300">{inv.entity_name}</td>
                  <td className="px-6 py-4 font-mono text-emerald-400">
                    ${inv.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {inv.currency}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      {inv.payment_status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-400">{new Date(inv.issue_date).toLocaleDateString()}</td>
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
