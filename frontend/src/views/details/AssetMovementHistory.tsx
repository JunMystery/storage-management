import React, { useEffect, useState } from 'react';
import { MovementLedgerEntry } from '../../types';
import { request } from '../../lib/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ArrowRight, User, RefreshCw, History } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface AssetMovementHistoryProps {
  assetId: string;
  assetTag: string;
}

export const AssetMovementHistory: React.FC<AssetMovementHistoryProps> = ({ assetId, assetTag }) => {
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
          setHistory(list.filter((tx) => tx.asset_id === assetId || tx.asset_tag === assetTag));
        }
      } catch (err) {
        console.error('Failed to load asset movement history:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchHistory();
    return () => {
      isMounted = false;
    };
  }, [assetId, assetTag]);

  return (
    <div className="bg-surface/90 border border-border rounded-2xl overflow-hidden shadow-md backdrop-blur-sm">
      <div className="p-4 border-b border-border bg-surface-elevated/40 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <History className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold text-foreground uppercase tracking-wider">
            {t('transactions.recentLedger')}
          </span>
        </div>
        <span className="text-[11px] text-emerald-400 font-mono font-semibold">
          {t('transactions.eventsRecorded', { count: history.length })}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="table-head-row">
            <tr>
              <th className="table-head-cell">{t('transactions.timestamp')}</th>
              <th className="table-head-cell">{t('transactions.type')}</th>
              <th className="table-head-cell">{t('transactions.path')}</th>
              <th className="table-head-cell">{t('transactions.operator')}</th>
              <th className="table-head-cell text-right">{t('transactions.notesTicket')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-slate-300">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400">
                  <RefreshCw className="w-4 h-4 animate-spin inline mr-2 text-emerald-400" />
                  {t('transactions.loadingHistory')}
                </td>
              </tr>
            ) : history.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500 italic">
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
                  <td className="py-2.5 px-4 text-[11px] max-w-xs truncate text-slate-300">
                    {tx.source_name_path || tx.dest_name_path ? (
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400 truncate max-w-[120px]">
                          {tx.source_name_path || t('transactions.externalOrigin')}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span className="text-emerald-400 font-semibold truncate max-w-[140px]">
                          {tx.dest_name_path || t('transactions.consumedOrDecommissioned')}
                        </span>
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
                  <td className="py-2.5 px-4 text-right text-slate-400 text-[11px] max-w-sm truncate">
                    {tx.reference_ticket ? (
                      <span className="font-mono text-sky-400 font-semibold mr-1.5">[{tx.reference_ticket}]</span>
                    ) : null}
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
