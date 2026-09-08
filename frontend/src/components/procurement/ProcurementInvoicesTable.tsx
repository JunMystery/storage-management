import React from 'react';
import { Invoice } from '../../types';
import { usePagination } from '../../hooks/usePagination';
import { Pagination } from '../common/Pagination';
import { TableSkeleton } from '../common/TableSkeleton';
import { TableEmptyState } from '../common/TableEmptyState';
import { FileText } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface ProcurementInvoicesTableProps {
  invoices: Invoice[];
  isLoading?: boolean;
}

export const ProcurementInvoicesTable: React.FC<ProcurementInvoicesTableProps> = ({
  invoices,
  isLoading = false,
}) => {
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
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="table-head-row">
            <tr>
              <th className="table-head-cell">{t('procurement.invoiceNumber')}</th>
              <th className="table-head-cell">{t('procurement.vendor')}</th>
              <th className="table-head-cell">{t('procurement.amount')}</th>
              <th className="table-head-cell">{t('procurement.paymentStatus')}</th>
              <th className="table-head-cell">{t('procurement.issueDate')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-foreground">
            {isLoading ? (
              <TableSkeleton columns={5} rows={pageSize > 5 ? 5 : pageSize} />
            ) : totalItems === 0 ? (
              <TableEmptyState
                colSpan={5}
                title={t('procurement.noInvoices')}
                description={t('common.noData')}
                icon={<FileText className="w-8 h-8 text-emerald-400/80" />}
              />
            ) : (
              paginatedItems.map((inv, idx) => (
                <tr
                  key={inv.id}
                  className="table-row-hover animate-row-enter"
                  style={{ animationDelay: `${Math.min(idx * 35, 350)}ms` }}
                >
                  <td className="px-5 py-3.5 font-mono font-bold text-emerald-400">{inv.invoice_number}</td>
                  <td className="px-5 py-3.5 text-slate-300">{inv.entity_name}</td>
                  <td className="px-5 py-3.5 font-mono text-emerald-400">
                    {formatCurrency(inv.total_amount)} {inv.currency}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {inv.payment_status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-400 font-mono">{formatDate(inv.issue_date)}</td>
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
