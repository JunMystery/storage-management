import React from 'react';
import { Server, Activity, Boxes, AlertTriangle } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface UnifiedInventoryKpiProps {
  totalAssets: number;
  deployedAssets: number;
  totalConsumables: number;
  lowStockCount: number;
  outOfStockCount: number;
}

export const UnifiedInventoryKpi: React.FC<UnifiedInventoryKpiProps> = ({
  totalAssets,
  deployedAssets,
  totalConsumables,
  lowStockCount,
  outOfStockCount,
}) => {
  const { t } = useI18n();
  const alertTotal = lowStockCount + outOfStockCount;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
      {/* 1. Total Assets */}
      <div className="bg-surface border border-border rounded-xl p-3 flex items-center space-x-3 shadow-xs">
        <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
          <Server className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block truncate">
            {t('dashboard.totalAssets')}
          </span>
          <span className="text-base font-bold text-foreground block font-mono">
            {totalAssets}
          </span>
        </div>
      </div>

      {/* 2. Deployed Assets */}
      <div className="bg-surface border border-border rounded-xl p-3 flex items-center space-x-3 shadow-xs">
        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
          <Activity className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block truncate">
            {t('dashboard.operatingAssets')}
          </span>
          <span className="text-base font-bold text-emerald-400 block font-mono">
            {deployedAssets}
          </span>
        </div>
      </div>

      {/* 3. Consumable Items */}
      <div className="bg-surface border border-border rounded-xl p-3 flex items-center space-x-3 shadow-xs">
        <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
          <Boxes className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block truncate">
            {t('dashboard.stockInventory')}
          </span>
          <span className="text-base font-bold text-foreground block font-mono">
            {totalConsumables}
          </span>
        </div>
      </div>

      {/* 4. Stock Alerts */}
      <div className="bg-surface border border-border rounded-xl p-3 flex items-center space-x-3 shadow-xs">
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
            alertTotal > 0
              ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
              : 'bg-surface-elevated border-border text-slate-500'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block truncate">
            {t('dashboard.stockAlerts')}
          </span>
          <span
            className={`text-base font-bold block font-mono ${
              alertTotal > 0 ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            {alertTotal}
          </span>
        </div>
      </div>
    </div>
  );
};
