import React from 'react';
import { ArrowRight, User, RefreshCw, Info, Copy, Package } from 'lucide-react';
import { TransactionGroup } from '../../types/transactionGroup';
import { useI18n } from '../../i18n/useI18n';
import { usePagination } from '../../hooks/usePagination';
import { Pagination } from '../common/Pagination';
import { useContextMenu, ContextMenuAction } from '../../context/ContextMenuContext';

interface TransactionTableProps {
  transactions: TransactionGroup[];
  isLoading: boolean;
  onSelectTransaction?: (tx: TransactionGroup) => void;
}

const getTypeBadgeStyle = (type: string): string => {
  switch (type.toLowerCase()) {
    case 'inbound': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    case 'relocation': return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
    case 'deployment': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
    case 'outbound': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    case 'rma_out':
    case 'rma_in': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  }
};

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  isLoading,
  onSelectTransaction,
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
  } = usePagination(transactions, { initialPageSize: 20 });

  const handleRowContextMenu = (e: React.MouseEvent, tx: TransactionGroup) => {
    const actions: ContextMenuAction[] = [
      {
        id: 'inspect',
        label: t('assets.inspect') || 'View Details',
        icon: <Info className="w-4 h-4 text-emerald-400" />,
        onClick: () => onSelectTransaction?.(tx),
        variant: 'primary',
      },
      {
        id: 'copy-id',
        label: t('transactions.copyTxId') || 'Copy Transaction ID',
        icon: <Copy className="w-4 h-4 text-slate-400" />,
        onClick: () => navigator.clipboard.writeText(tx.id),
      },
    ];

    openContextMenu(e, actions, `Tx: ${tx.movement_type.toUpperCase()}`);
  };

  return (
    <div className="table-container">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="table-head-row">
            <tr>
              <th className="table-head-cell">{t('transactions.transactionId')}</th>
              <th className="table-head-cell">{t('transactions.type')}</th>
              <th className="table-head-cell">{t('transactions.date')}</th>
              <th className="table-head-cell">{t('transactions.path')}</th>
              <th className="table-head-cell">{t('transactions.totalQty')}</th>
              <th className="table-head-cell">{t('transactions.operator')}</th>
              <th className="table-head-cell text-right">{t('transactions.notes')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60 text-foreground">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center gap-2">
                    <RefreshCw className="w-5 h-5 animate-spin text-emerald-400" />
                    <span>{t('common.loading')}</span>
                  </div>
                </td>
              </tr>
            ) : totalItems === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400">
                  {t('transactions.noTransactions')}
                </td>
              </tr>
            ) : (
              paginatedItems.map((tx) => (
                <tr
                  key={tx.id}
                  onClick={() => onSelectTransaction?.(tx)}
                  onContextMenu={(e) => handleRowContextMenu(e, tx)}
                  className="hover:bg-surface-elevated/60 transition-colors cursor-pointer group select-none"
                >
                  <td className="py-3 px-4 font-mono text-[11px] whitespace-nowrap">
                    <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
                      <span title={tx.id}>{tx.id}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(tx.id);
                        }}
                        title={t('transactions.copyTxId')}
                        className="opacity-0 group-hover:opacity-100 hover:text-white transition-opacity p-0.5 rounded text-slate-400"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${getTypeBadgeStyle(tx.movement_type)}`}>
                        {tx.movement_type.toUpperCase()}
                      </span>
                      {tx.item_count > 1 && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-surface border border-border text-[10px] font-mono text-slate-400">
                          <Package className="w-2.5 h-2.5 text-slate-500" />
                          {tx.item_count}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                    {formatDate(tx.timestamp)}
                  </td>
                  <td className="py-3 px-4 text-slate-300 max-w-xs truncate">
                    {tx.source_name_path || tx.dest_name_path ? (
                      <div className="flex items-center gap-1 text-[11px]">
                        <span className="text-slate-400 truncate max-w-[120px]">
                          {tx.source_name_path || t('transactions.origin')}
                        </span>
                        <ArrowRight className="w-3 h-3 text-slate-500 flex-shrink-0" />
                        <span className={tx.has_multiple_destinations ? 'text-amber-400 font-medium' : 'text-emerald-400 truncate max-w-[120px]'}>
                          {tx.has_multiple_destinations ? t('transactions.multipleDestinations') : (tx.dest_name_path || t('transactions.destination'))}
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-500">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap font-mono font-semibold">
                    <span className="text-emerald-400">
                      +{tx.total_quantity}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-medium">
                      <User className="w-3 h-3 text-slate-500" />
                      <span>{tx.user_name || tx.performed_by_user_id || 'System'}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right text-slate-400 text-[11px] max-w-[220px] truncate">
                    {tx.notes || '-'}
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
