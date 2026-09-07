import React, { useMemo, useState } from 'react';
import { RefreshCw, ChevronsUpDown } from 'lucide-react';
import { MovementLedgerEntry } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { usePagination } from '../../hooks/usePagination';
import { Pagination } from '../common/Pagination';
import { TransactionSessionRow, TransactionSession } from './TransactionSessionRow';

interface TransactionSessionTableProps {
  transactions: MovementLedgerEntry[];
  isLoading: boolean;
  onSelectTransaction?: (tx: MovementLedgerEntry) => void;
}

export const TransactionSessionTable: React.FC<TransactionSessionTableProps> = ({
  transactions,
  isLoading,
  onSelectTransaction,
}) => {
  const { t } = useI18n();
  const [expandedSessionIds, setExpandedSessionIds] = useState<Set<string>>(new Set());

  const sessions = useMemo(() => {
    const sessionMap = new Map<string, TransactionSession>();

    transactions.forEach((tx) => {
      const sessionId = tx.reference_ticket || `TX-${tx.id.slice(0, 8)}`;
      if (!sessionMap.has(sessionId)) {
        sessionMap.set(sessionId, {
          sessionId,
          movementType: tx.movement_type,
          timestamp: tx.timestamp,
          userName: tx.user_name || tx.performed_by_user_id || 'System',
          items: [tx],
          sourcePath: tx.source_name_path || '',
          destPath: tx.dest_name_path || '',
          hasMultipleDestinations: false,
          notes: tx.notes,
        });
      } else {
        const existing = sessionMap.get(sessionId)!;
        existing.items.push(tx);
        if (existing.destPath && tx.dest_name_path && existing.destPath !== tx.dest_name_path) {
          existing.hasMultipleDestinations = true;
        } else if (!existing.destPath && tx.dest_name_path) {
          existing.destPath = tx.dest_name_path;
        }
      }
    });

    return Array.from(sessionMap.values());
  }, [transactions]);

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
  } = usePagination(sessions, { initialPageSize: 15 });

  const toggleExpand = (sessionId: string) => {
    setExpandedSessionIds((prev) => {
      const next = new Set(prev);
      if (next.has(sessionId)) {
        next.delete(sessionId);
      } else {
        next.add(sessionId);
      }
      return next;
    });
  };

  const handleToggleExpandAll = () => {
    if (expandedSessionIds.size === paginatedItems.length && paginatedItems.length > 0) {
      setExpandedSessionIds(new Set());
    } else {
      setExpandedSessionIds(new Set(paginatedItems.map((s) => s.sessionId)));
    }
  };

  return (
    <div className="table-container">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="table-head-row">
            <tr>
              <th className="py-2.5 px-3 w-8">
                <button
                  type="button"
                  onClick={handleToggleExpandAll}
                  title={expandedSessionIds.size > 0 ? t('transactions.collapseAll') : t('transactions.expandAll')}
                  className="p-1 rounded text-slate-400 hover:text-white transition-colors"
                >
                  <ChevronsUpDown className="w-3.5 h-3.5" />
                </button>
              </th>
              <th className="table-head-cell">{t('transactions.transferSessionId')}</th>
              <th className="table-head-cell">{t('transactions.type')}</th>
              <th className="table-head-cell">{t('transactions.totalQty')}</th>
              <th className="table-head-cell">{t('transactions.path')}</th>
              <th className="table-head-cell">{t('transactions.date')}</th>
              <th className="table-head-cell">{t('transactions.operator')}</th>
              <th className="table-head-cell text-right">{t('transactions.notes')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60 text-foreground">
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
              paginatedItems.map((session) => (
                <TransactionSessionRow
                  key={session.sessionId}
                  session={session}
                  isExpanded={expandedSessionIds.has(session.sessionId)}
                  onToggleExpand={() => toggleExpand(session.sessionId)}
                  onSelectTransaction={onSelectTransaction}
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
    </div>
  );
};
