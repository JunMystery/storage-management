import React, { useMemo } from 'react';
import { Order } from '../../types';
import { usePagination } from '../../hooks/usePagination';
import { useBulkSelection } from '../../hooks/useBulkSelection';
import { useOrderRowMenu } from '../../hooks/useOrderRowMenu';
import { Pagination } from '../common/Pagination';
import { TableSkeleton } from '../common/TableSkeleton';
import { TableEmptyState } from '../common/TableEmptyState';
import { BulkActionBar, BulkActionItem } from '../common/BulkActionBar';
import { CheckCircle, PackageCheck, Trash2, XCircle, Truck, Ban } from 'lucide-react';
import { useContextMenu } from '../../context/ContextMenuContext';
import { useI18n } from '../../i18n/useI18n';
import { ProcurementOrderRow } from './ProcurementOrderRow';

interface ProcurementOrdersTableProps {
  orders: Order[];
  isLoading?: boolean;
  onApprove?: (id: string) => void;
  onReject?: (id: string, reason?: string) => void;
  onReceive?: (ord: Order) => void;
  onSelectOrder?: (ord: Order) => void;
  onDiscard?: (id: string) => void;
  onConfirmDelivery?: (ord: Order) => void;
  onCancelOrder?: (ord: Order) => void;
  onBulkApprove?: (ids: string[]) => void;
  onBulkReject?: (ids: string[]) => void;
  onBulkConfirmDelivery?: (ids: string[]) => void;
  onBulkCancel?: (ids: string[]) => void;
  onBulkDiscard?: (ids: string[]) => void;
}

export const ProcurementOrdersTable: React.FC<ProcurementOrdersTableProps> = ({
  orders,
  isLoading = false,
  onApprove,
  onReject,
  onReceive,
  onSelectOrder,
  onDiscard,
  onConfirmDelivery,
  onCancelOrder,
  onBulkApprove,
  onBulkReject,
  onBulkConfirmDelivery,
  onBulkCancel,
  onBulkDiscard,
}) => {
  const { t } = useI18n();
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

  const {
    selectedIds,
    selectedCount,
    isSelected,
    toggle,
    toggleAll,
    clearSelection,
    isAllSelected,
    isPartiallySelected,
  } = useBulkSelection<string>();

  const { getOrderRowActions } = useOrderRowMenu({
    onApprove,
    onReject,
    onReceive,
    onSelectOrder,
    onDiscard,
    onConfirmDelivery,
    onCancelOrder,
  });

  const selectedOrders = useMemo(
    () => orders.filter((o) => selectedIds.has(o.id)),
    [orders, selectedIds]
  );

  const bulkActions = useMemo<BulkActionItem[]>(() => {
    const list: BulkActionItem[] = [];
    const pending = selectedOrders.filter((o) => o.status === 'pending_approval').map((o) => o.id);
    const approved = selectedOrders.filter((o) => o.status === 'approved').map((o) => o.id);
    const cancellable = selectedOrders.filter((o) => o.status === 'approved' || o.status === 'in_progress').map((o) => o.id);
    const drafts = selectedOrders.filter((o) => o.status === 'draft').map((o) => o.id);

    if (pending.length > 0 && onBulkApprove) {
      list.push({
        id: 'bulk-approve',
        label: `${t('procurement.bulkApprove')} (${pending.length})`,
        icon: <CheckCircle className="w-3.5 h-3.5" />,
        variant: 'primary',
        onClick: () => { onBulkApprove(pending); clearSelection(); },
      });
    }
    if (pending.length > 0 && onBulkReject) {
      list.push({
        id: 'bulk-reject',
        label: `${t('procurement.bulkReject')} (${pending.length})`,
        icon: <XCircle className="w-3.5 h-3.5" />,
        variant: 'danger',
        onClick: () => { onBulkReject(pending); clearSelection(); },
      });
    }
    if (approved.length > 0 && onBulkConfirmDelivery) {
      list.push({
        id: 'bulk-confirm',
        label: `${t('procurement.bulkConfirmDelivery')} (${approved.length})`,
        icon: <Truck className="w-3.5 h-3.5" />,
        variant: 'primary',
        onClick: () => { onBulkConfirmDelivery(approved); clearSelection(); },
      });
    }
    if (cancellable.length > 0 && onBulkCancel) {
      list.push({
        id: 'bulk-cancel',
        label: `${t('procurement.bulkCancel')} (${cancellable.length})`,
        icon: <Ban className="w-3.5 h-3.5" />,
        variant: 'danger',
        onClick: () => { onBulkCancel(cancellable); clearSelection(); },
      });
    }
    if (drafts.length > 0 && onBulkDiscard) {
      list.push({
        id: 'bulk-discard',
        label: `${t('procurement.bulkDiscard')} (${drafts.length})`,
        icon: <Trash2 className="w-3.5 h-3.5" />,
        variant: 'danger',
        onClick: () => { onBulkDiscard(drafts); clearSelection(); },
      });
    }
    return list;
  }, [selectedOrders, onBulkApprove, onBulkReject, onBulkConfirmDelivery, onBulkCancel, onBulkDiscard, clearSelection, t]);

  const pageIds = paginatedItems.map((o) => o.id);

  return (
    <div className="table-container relative">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="table-head-row">
            <tr>
              <th className="table-head-cell w-10 text-center px-3">
                <input
                  type="checkbox"
                  aria-label={t('common.selectAll')}
                  className="rounded border-border text-emerald-500 focus:ring-emerald-500/20 bg-surface cursor-pointer"
                  checked={pageIds.length > 0 && isAllSelected(pageIds)}
                  ref={(el) => { if (el) el.indeterminate = isPartiallySelected(pageIds); }}
                  onChange={() => toggleAll(pageIds)}
                />
              </th>
              <th className="table-head-cell whitespace-nowrap">{t('procurement.orderNumber')}</th>
              <th className="table-head-cell whitespace-nowrap">{t('common.status')}</th>
              <th className="table-head-cell whitespace-nowrap">{t('procurement.vendor')}</th>
              <th className="table-head-cell whitespace-nowrap">{t('procurement.totalQuantity')}</th>
              <th className="table-head-cell whitespace-nowrap">{t('procurement.totalCost')}</th>
              <th className="table-head-cell whitespace-nowrap">{t('procurement.operator')}</th>
              <th className="table-head-cell whitespace-nowrap">{t('common.date')}</th>
              <th className="table-head-cell whitespace-nowrap text-center w-12">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-foreground">
            {isLoading ? (
              <TableSkeleton columns={9} rows={pageSize > 5 ? 5 : pageSize} />
            ) : totalItems === 0 ? (
              <TableEmptyState
                colSpan={9}
                title={t('procurement.noOrdersFound')}
                description={t('common.noData')}
                icon={<PackageCheck className="w-8 h-8 text-emerald-400/80" />}
              />
            ) : (
              paginatedItems.map((ord, idx) => (
                <ProcurementOrderRow
                  key={ord.id}
                  ord={ord}
                  idx={idx}
                  checked={isSelected(ord.id)}
                  onToggle={toggle}
                  onSelectOrder={onSelectOrder}
                  getOrderRowActions={getOrderRowActions}
                  openContextMenu={openContextMenu}
                />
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

      <BulkActionBar
        selectedCount={selectedCount}
        onClear={clearSelection}
        actions={bulkActions}
        itemLabel={t('procurement.ordersTab')}
      />
    </div>
  );
};
