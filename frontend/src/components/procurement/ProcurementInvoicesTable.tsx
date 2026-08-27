import React from 'react';
import { Invoice } from '../../types';
import { usePagination } from '../../hooks/usePagination';
import { Pagination } from '../common/Pagination';
import { useI18n } from '../../i18n/useI18n';

interface ProcurementInvoicesTableProps {
  invoices: Invoice[];
}

export const ProcurementInvoicesTable: React.FC<ProcurementInvoicesTableProps> = ({ invoices }) => {
  const { t, formatDate, formatCurrency } = useI18n();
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
    <div className="table-container">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="table-head-row">
            <tr>
              <th className="table-head-cell">{t('procurement.invoiceNumber')}</th>
              <th className="table-head-cell">{t('procurement.vendor')}</th>
              <th className="table-head-cell">{t('procurement.amount')}</th>
              <th className="table-head-cell">{t('procurement.paymentStatus')}</th>
              <th className="table-head-cell">{t('procurement.issueDate')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {totalItems === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-slate-500">
                  {t('procurement.noInvoices')}
                </td>
              </tr>
            ) : (
              paginatedItems.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-800/30 transition">
                  <td className="px-6 py-4 font-mono font-medium text-slate-200">{inv.invoice_number}</td>
                  <td className="px-6 py-4 text-slate-300">{inv.entity_name}</td>
                  <td className="px-6 py-4 font-mono text-emerald-400">
                    {formatCurrency(inv.total_amount)} {inv.currency}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      {inv.payment_status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-400">{formatDate(inv.issue_date)}</td>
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
