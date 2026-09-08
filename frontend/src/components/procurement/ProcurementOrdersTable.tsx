import React from 'react';
import { Order } from '../../types';
import { usePagination } from '../../hooks/usePagination';
import { Pagination } from '../common/Pagination';
import { TableSkeleton } from '../common/TableSkeleton';
import { TableEmptyState } from '../common/TableEmptyState';
import { StatusBadge } from '../common/StatusBadge';
import { CheckCircle, PackageCheck, Info, Copy, ArrowDownToLine } from 'lucide-react';
import { useContextMenu, ContextMenuAction } from '../../context/ContextMenuContext';
import { useI18n } from '../../i18n/useI18n';

interface ProcurementOrdersTableProps {
  orders: Order[];
  isLoading?: boolean;
  onApprove: (id: string) => void;
  onReceive: (ord: Order) => void;
  onSelectOrder?: (ord: Order) => void;
}

export const ProcurementOrdersTable: React.FC<ProcurementOrdersTableProps> = ({
  orders,
  isLoading = false,
  onApprove,
  onReceive,
  onSelectOrder,
}) => {
  const { t, formatDate } = useI18n();
  const { openContextMenu } = useContextMenu();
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

  const getOrderRowActions = (ord: Order): ContextMenuAction[] => {
    const actions: ContextMenuAction[] = [
      {
        id: 'inspect',
        label: t('procurement.viewOrderDetails'),
        icon: <Info className="w-4 h-4 text-emerald-400" />,
        onClick: () => onSelectOrder?.(ord),
        variant: 'primary',
      },
    ];

    if (ord.status === 'pending_approval') {
      actions.push({
        id: 'approve',
        label: t('procurement.approveOrder'),
        icon: <CheckCircle className="w-4 h-4 text-sky-400" />,
        onClick: () => onApprove(ord.id),
      });
    }

    if (ord.status !== 'completed') {
      actions.push({
        id: 'receive',
        label: t('procurement.receiveLineItems'),
        icon: <PackageCheck className="w-4 h-4 text-emerald-400" />,
        onClick: () => onReceive(ord),
      });
    }

    actions.push({
      id: 'copy-po',
      label: `${t('procurement.copyPoNumber')} (${ord.order_number})`,
      icon: <Copy className="w-4 h-4 text-slate-400" />,
      onClick: () => navigator.clipboard.writeText(ord.order_number),
      divider: true,
    });

    return actions;
  };

  return (
    <div className="table-container">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="table-head-row">
            <tr>
              <th className="table-head-cell">{t('procurement.orderNumber')}</th>
              <th className="table-head-cell">{t('procurement.orderType')}</th>
              <th className="table-head-cell">{t('common.status')}</th>
              <th className="table-head-cell">{t('procurement.itemsCount')}</th>
              <th className="table-head-cell">{t('procurement.createdDate')}</th>
              <th className="table-head-cell text-right">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-foreground">
            {isLoading ? (
              <TableSkeleton columns={6} rows={pageSize > 5 ? 5 : pageSize} />
            ) : totalItems === 0 ? (
              <TableEmptyState
                colSpan={6}
                title={t('procurement.noOrdersFound')}
                description={t('common.noData')}
                icon={<PackageCheck className="w-8 h-8 text-emerald-400/80" />}
              />
            ) : (
              paginatedItems.map((ord, idx) => (
                <tr
                  key={ord.id}
                  onClick={() => onSelectOrder?.(ord)}
                  onContextMenu={(e) => openContextMenu(e, getOrderRowActions(ord), ord.order_number)}
                  className="table-row-hover animate-row-enter cursor-pointer group select-none"
                  style={{ animationDelay: `${Math.min(idx * 35, 350)}ms` }}
                >
                  <td className="px-5 py-3.5 font-mono font-bold text-emerald-400 group-hover:underline transition-colors">
                    {ord.order_number}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={ord.order_type} size="sm" />
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={ord.status} size="sm" />
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-300 font-mono">
                    {t('procurement.lineItemsCount', { count: ord.items?.length || 0 })}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-400 font-mono">
                    {formatDate(ord.created_at)}
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-2" onClick={(e) => e.stopPropagation()}>
                    {ord.status === 'pending_approval' && (
                      <button
                        onClick={() => onApprove(ord.id)}
                        className="px-2.5 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold shadow-sm active:scale-90 transition-all"
                      >
                        <CheckCircle className="w-3.5 h-3.5 inline mr-1" />
                        {t('procurement.approveOrder')}
                      </button>
                    )}
                    {ord.status === 'approved' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onReceive(ord);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-sm transition-all"
                        title={t('procurement.proceedToIntake')}
                      >
                        <ArrowDownToLine className="w-3.5 h-3.5" />
                        <span>{t('procurement.proceedToIntake')}</span>
                      </button>
                    )}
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
