import React from 'react';
import { ArrowRight, User, RefreshCw, Eye } from 'lucide-react';
import { MovementLedgerEntry } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { usePagination } from '../../hooks/usePagination';
import { Pagination } from '../common/Pagination';
import { TransactionBadge } from './TransactionBadge';
import { AssetChip } from '../details/AssetChip';
import { SKUChip } from '../details/SKUChip';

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

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-elevated/70 text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-border">
            <tr>
              <th className="py-3 px-4">{t('transactions.timestamp')}</th>
              <th className="py-3 px-4">{t('transactions.type')}</th>
              <th className="py-3 px-4">{t('transactions.entity')}</th>
              <th className="py-3 px-4">{t('transactions.quantity')}</th>
              <th className="py-3 px-4">{t('transactions.path')}</th>
              <th className="py-3 px-4">{t('transactions.operator')}</th>
              <th className="py-3 px-4">{t('transactions.notes')}</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60 text-slate-200">
            {isLoading ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center gap-2">
                    <RefreshCw className="w-5 h-5 animate-spin text-emerald-400" />
                    <span>{t('common.loading')}</span>
                  </div>
                </td>
              </tr>
            ) : totalItems === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  {t('transactions.noTransactions')}
                </td>
              </tr>
            ) : (
              paginatedItems.map((tx) => (
                <tr
                  key={tx.id}
                  onClick={() => onSelectTransaction?.(tx)}
                  className="hover:bg-surface-elevated/60 transition-colors cursor-pointer group"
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
                        <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                        <span className="text-emerald-400 font-medium truncate max-w-[140px]">
                          {tx.dest_name_path || t('transactions.destination')}
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-500">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>{tx.user_name || 'System'}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-400 max-w-sm truncate">{tx.notes || '-'}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTransaction?.(tx);
                      }}
                      className="p-1.5 rounded-lg bg-surface-elevated hover:bg-emerald-500/10 border border-border hover:border-emerald-500/30 text-slate-400 hover:text-emerald-400 transition-colors"
                      title="View Full Transaction"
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
