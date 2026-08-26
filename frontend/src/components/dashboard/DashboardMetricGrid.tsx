import React from 'react';
import { Server, Activity, AlertTriangle, Clock } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface DashboardMetricGridProps {
  totalAssets: number;
  deployedAssets: number;
  inStockAssets: number;
  occupancyPercentage: string;
  occupiedRackUnits: number;
  totalRackUnits: number;
  lowStockItemsCount: number;
  lowStockSummary: string;
  warrantyAlertsCount: number;
}

export const DashboardMetricGrid: React.FC<DashboardMetricGridProps> = ({
  totalAssets,
  deployedAssets,
  inStockAssets,
  occupancyPercentage,
  occupiedRackUnits,
  totalRackUnits,
  lowStockItemsCount,
  lowStockSummary,
  warrantyAlertsCount,
}) => {
  const { t } = useI18n();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      <div className="bg-surface rounded-xl border border-border p-5 shadow-lg card-hover">
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-xs uppercase font-bold tracking-wider">{t('dashboard.totalAssets')}</span>
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Server className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <span className="text-2xl font-extrabold text-white">{totalAssets}</span>
          <span className="text-xs text-emerald-400 block mt-1 font-medium">
            🟢 {t('dashboard.deployedCount', { count: deployedAssets })} | 🟣 {t('dashboard.inStockCount', { count: inStockAssets })}
          </span>
        </div>
      </div>

      <div className="bg-surface rounded-xl border border-border p-5 shadow-lg card-hover">
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-xs uppercase font-bold tracking-wider">{t('dashboard.rackOccupancy')}</span>
          <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Activity className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <span className="text-2xl font-extrabold text-white">{occupancyPercentage}%</span>
          <span className="text-xs text-slate-400 block mt-1">
            {t('dashboard.allocatedUnits', { used: occupiedRackUnits, total: totalRackUnits || 42 })}
          </span>
        </div>
      </div>

      <div className="bg-surface rounded-xl border border-border p-5 shadow-lg card-hover">
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-xs uppercase font-bold tracking-wider">{t('dashboard.lowStockSkus')}</span>
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <span className="text-2xl font-extrabold text-white">{lowStockItemsCount} SKUs</span>
          <span className="text-xs text-amber-400 block mt-1 font-medium truncate">
            {lowStockSummary}
          </span>
        </div>
      </div>

      <div className="bg-surface rounded-xl border border-border p-5 shadow-lg card-hover">
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-xs uppercase font-bold tracking-wider">{t('dashboard.warrantyAlerts')}</span>
          <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <span className="text-2xl font-extrabold text-white">{warrantyAlertsCount} Units</span>
          <span className="text-xs text-rose-400 block mt-1 font-medium">
            {warrantyAlertsCount > 0 ? t('dashboard.warrantyNotice') : '✅ All hardware under warranty'}
          </span>
        </div>
      </div>
    </div>
  );
};
