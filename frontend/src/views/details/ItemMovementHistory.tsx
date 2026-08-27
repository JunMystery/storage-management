import React, { useEffect, useState } from 'react';
import { MovementLedgerEntry } from '../../types';
import { request } from '../../lib/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ArrowRight, User, RefreshCw, History } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface ItemMovementHistoryProps {
  itemId: string;
  itemSku: string;
}

export const ItemMovementHistory: React.FC<ItemMovementHistoryProps> = ({ itemId, itemSku }) => {
  const [history, setHistory] = useState<MovementLedgerEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { t, formatDateTime } = useI18n();

  useEffect(() => {
    let isMounted = true;
    const fetchHistory = async () => {
      setIsLoading(true);
      try {
        const res = await request<MovementLedgerEntry[]>('/api/v1/ledger');
        if (isMounted) {
          const list = Array.isArray(res) ? res : [];
          setHistory(list.filter((tx) => tx.item_id === itemId || tx.item_sku === itemSku));
        }
      } catch (err) {
        console.error('Failed to load item movement history:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchHistory();
    return () => {
      isMounted = false;
    };
  }, [itemId, itemSku]);

  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
      <div className="p-4 border-b border-border bg-surface-elevated/40 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <History className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-white uppercase tracking-wider">
            {t('transactions.recentLedger')}
          </span>
        </div>
        <span className="text-[11px] text-slate-400 font-mono">
          {t('transactions.eventsRecorded', { count: history.length })}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="table-head-row">
            <tr>
              <th className="table-head-cell">{t('transactions.timestamp')}</th>
              <th className="table-head-cell">{t('transactions.type')}</th>
              <th className="table-head-cell">{t('transactions.qtyDelta')}</th>
              <th className="table-head-cell">{t('transactions.path')}</th>
              <th className="table-head-cell">{t('transactions.operator')}</th>
              <th className="table-head-cell">{t('transactions.notesTicket')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-slate-300">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  <RefreshCw className="w-4 h-4 animate-spin inline mr-2 text-emerald-400" />
                  {t('transactions.loadingHistory')}
                </td>
              </tr>
            ) : history.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-500 italic">
                  {t('transactions.noHistory')}
                </td>
              </tr>
            ) : (
              history.map((tx) => (
                <tr key={tx.id} className="hover:bg-surface-elevated/40 transition-colors">
                  <td className="py-2.5 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                    {formatDateTime(tx.timestamp)}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <StatusBadge status={tx.movement_type} size="sm" />
                  </td>
                  <td className="py-2.5 px-4 font-mono font-bold whitespace-nowrap">
                    <span className={tx.quantity >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                      {tx.quantity > 0 ? '+' + tx.quantity : tx.quantity}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-[11px] max-w-xs truncate text-slate-300">
                    {tx.source_name_path || tx.dest_name_path ? (
                      <div className="flex items-center gap-1">
                        <span className="text-slate-400 truncate max-w-[100px]">{tx.source_name_path || t('transactions.origin')}</span>
                        <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                        <span className="text-emerald-400 font-medium truncate max-w-[120px]">{tx.dest_name_path || t('transactions.destination')}</span>
                      </div>
                    ) : (
                      <span className="text-slate-500">-</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3 h-3 text-slate-400" />
                      <span>{tx.user_name || t('common.system')}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-4 text-slate-400 text-[11px] max-w-sm truncate">
                    {tx.reference_ticket ? <span className="font-mono text-sky-400 mr-1.5">[{tx.reference_ticket}]</span> : null}
                    {tx.notes || '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
