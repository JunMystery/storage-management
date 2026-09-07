import React, { useMemo } from 'react';
import { Layers, PackageCheck, Clock, TrendingUp } from 'lucide-react';
import { TransactionGroup } from '../../types/transactionGroup';
import { useI18n } from '../../i18n/useI18n';

interface TransactionMetricsHeaderProps {
  transactions: TransactionGroup[];
}

export const TransactionMetricsHeader: React.FC<TransactionMetricsHeaderProps> = ({ transactions }) => {
  const { t, formatDate } = useI18n();

  const metrics = useMemo(() => {
    let totalUnits = 0;
    const typeCounts: Record<string, number> = {};

    transactions.forEach((tx) => {
      totalUnits += tx.total_quantity;
      typeCounts[tx.movement_type] = (typeCounts[tx.movement_type] || 0) + 1;
    });

    let topType = '-';
    let maxCount = 0;
    Object.entries(typeCounts).forEach(([type, count]) => {
      if (count > maxCount) {
        maxCount = count;
        topType = type;
      }
    });

    return {
      totalSessions: transactions.length,
      totalUnits,
      latestTimestamp: transactions[0]?.timestamp,
      topType: topType !== '-' ? topType.replace('_', ' ').toUpperCase() : '-',
    };
  }, [transactions]);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <div className="bg-surface border border-border rounded-xl p-3.5 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            {t('transactions.totalSessions')}
          </p>
          <p className="text-xl font-bold font-mono text-emerald-400 mt-0.5">
            {metrics.totalSessions}
          </p>
        </div>
        <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
          <Layers className="w-4 h-4" />
        </div>
      </div>

      <div className="bg-surface border border-border rounded-xl p-3.5 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            {t('transactions.totalUnitsMoved')}
          </p>
          <p className="text-xl font-bold font-mono text-cyan-400 mt-0.5">
            {metrics.totalUnits}
          </p>
        </div>
        <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
          <PackageCheck className="w-4 h-4" />
        </div>
      </div>

      <div className="bg-surface border border-border rounded-xl p-3.5 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            {t('transactions.topMovementType')}
          </p>
          <p className="text-sm font-bold font-mono text-amber-400 mt-1 truncate max-w-[140px]">
            {metrics.topType}
          </p>
        </div>
        <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
          <TrendingUp className="w-4 h-4" />
        </div>
      </div>

      <div className="bg-surface border border-border rounded-xl p-3.5 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            {t('transactions.latestActivity')}
          </p>
          <p className="text-xs font-mono text-slate-300 mt-1 truncate max-w-[150px]">
            {metrics.latestTimestamp ? formatDate(metrics.latestTimestamp) : '-'}
          </p>
        </div>
        <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
          <Clock className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};
