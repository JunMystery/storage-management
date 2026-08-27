import React from 'react';
import { MapPin, ArrowRight } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface TransactionPathVisualizerProps {
  sourcePath?: string;
  destPath?: string;
  movementType: string;
}

export const TransactionPathVisualizer: React.FC<TransactionPathVisualizerProps> = ({
  sourcePath,
  destPath,
  movementType,
}) => {
  const { t } = useI18n();

  return (
    <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-3">
      <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider block">
        {t('transactions.topologyPath')}
      </span>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-surface-elevated/70 border border-border/80">
        {/* Origin / Source Node */}
        <div className="flex-1 space-y-1">
          <div className="flex items-center space-x-1.5 text-xs text-slate-400">
            <MapPin className="w-3.5 h-3.5 text-slate-500" />
            <span>{t('transactions.originLocation')}</span>
          </div>
          <p className="font-medium text-white text-sm break-words">
            {sourcePath || <span className="text-slate-500 italic">{t('transactions.externalOrigin')}</span>}
          </p>
        </div>

        {/* Direction Flow Indicator */}
        <div className="flex flex-col items-center justify-center px-4 py-2 bg-slate-800/80 rounded-xl border border-border/60 shrink-0">
          <div className="flex items-center space-x-1 text-emerald-400 text-xs font-semibold uppercase font-mono">
            <span>{movementType.replace(/_/g, ' ')}</span>
            <ArrowRight className="w-4 h-4 text-emerald-400 animate-pulse" />
          </div>
        </div>

        {/* Destination Node */}
        <div className="flex-1 space-y-1 text-left sm:text-right">
          <div className="flex items-center sm:justify-end space-x-1.5 text-xs text-slate-400">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('transactions.destinationLocation')}</span>
          </div>
          <p className="font-medium text-emerald-400 text-sm break-words">
            {destPath || <span className="text-slate-500 italic">{t('transactions.consumedOrDecommissioned')}</span>}
          </p>
        </div>
      </div>
    </div>
  );
};
