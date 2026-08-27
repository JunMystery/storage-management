import React from 'react';
import { ArrowRight, User, RefreshCw, Info, Copy } from 'lucide-react';
import { MovementLedgerEntry } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { usePagination } from '../../hooks/usePagination';
import { Pagination } from '../common/Pagination';
import { TransactionBadge } from './TransactionBadge';
import { AssetChip } from '../details/AssetChip';
import { SKUChip } from '../details/SKUChip';
import { useContextMenu, ContextMenuAction } from '../../context/ContextMenuContext';

interface TransactionTableProps {
  transactions: MovementLedgerEntry[];
  isLoading: boolean;
  onSelectTransaction?: (tx: MovementLedgerEntry) => void;
}

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  isLoading,
  onSelectTransaction,
}) => {
  const { t, formatDateTime } = useI18n();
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

  const handleRowContextMenu = (e: React.MouseEvent, tx: MovementLedgerEntry) => {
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
        label: 'Copy Transaction ID',
        icon: <Copy className="w-4 h-4 text-slate-400" />,
        onClick: () => navigator.clipboard.writeText(tx.id),
      },
    ];

    if (tx.asset_tag) {
      actions.push({
        id: 'copy-tag',
        label: `Copy Asset Tag (${tx.asset_tag})`,
        icon: <Copy className="w-4 h-4 text-slate-400" />,
        onClick: () => navigator.clipboard.writeText(tx.asset_tag || ''),
      });
    }

    openContextMenu(e, actions, `Tx: ${tx.movement_type.toUpperCase()}`);
  };

  return (
    <div className="table-container">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="table-head-row">
            <tr>
              <th className="table-head-cell">{t('transactions.timestamp')}</th>
              <th className="table-head-cell">{t('transactions.type')}</th>
              <th className="table-head-cell">{t('transactions.entity')}</th>
              <th className="table-head-cell">{t('transactions.quantity')}</th>
              <th className="table-head-cell">{t('transactions.path')}</th>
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
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                    {formatDateTime(tx.timestamp)}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <TransactionBadge type={tx.movement_type} />
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    {tx.asset_tag || tx.asset_id ? (
                      <AssetChip assetOrTag={tx.asset_tag || tx.asset_id || ''} />
                    ) : tx.item_sku || tx.item_id ? (
                      <SKUChip itemOrSku={tx.item_sku || tx.item_id || ''} />
                    ) : (
                      <span className="text-slate-500">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap font-mono font-semibold">
                    <span className={tx.quantity >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                      {tx.quantity > 0 ? '+' + tx.quantity : tx.quantity}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-300 max-w-xs truncate">
                    {tx.source_name_path || tx.dest_name_path ? (
                      <div className="flex items-center gap-1 text-[11px]">
                        <span className="text-slate-400 truncate max-w-[120px]">
                          {tx.source_name_path || t('transactions.origin')}
                        </span>
                        <ArrowRight className="w-3 h-3 text-slate-500 flex-shrink-0" />
                        <span className="text-emerald-400 truncate max-w-[120px]">
                          {tx.dest_name_path || t('transactions.destination')}
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-500">-</span>
                    )}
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
