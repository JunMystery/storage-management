import React from 'react';
import { Server, Activity, AlertTriangle, Clock, ArrowUpRight } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { useAppNavigation } from '../../context/NavigationContext';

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
  const { navigateToView } = useAppNavigation();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
      {/* 1. Hardware Assets Card */}
      <div
        onClick={() => navigateToView('assets')}
        className="bg-surface hover:bg-surface-elevated rounded-xl border border-border hover:border-emerald-500/40 p-4 shadow-md transition-all cursor-pointer group flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-bold tracking-wider group-hover:text-emerald-400 transition-colors">
              {t('dashboard.totalAssets')}
            </span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:bg-emerald-500/20 transition-colors">
              <Server className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-white font-mono">{totalAssets}</span>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        <div className="mt-2.5 pt-2 border-t border-border/60 flex items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigateToView('assets', { assetFilters: { status: 'deployed' } });
            }}
            className="px-2 py-0.5 rounded bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-400 text-[11px] font-semibold border border-emerald-500/30 transition"
            title="Filter Deployed Hardware"
          >
            🟢 {deployedAssets} Deployed
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigateToView('assets', { assetFilters: { status: 'in_stock' } });
            }}
            className="px-2 py-0.5 rounded bg-purple-500/10 hover:bg-purple-500/25 text-purple-400 text-[11px] font-semibold border border-purple-500/30 transition"
            title="Filter In-Stock Spares"
          >
            🟣 {inStockAssets} In Stock
          </button>
        </div>
      </div>

      {/* 2. Rack Occupancy Card */}
      <div
        onClick={() => navigateToView('locations')}
        className="bg-surface hover:bg-surface-elevated rounded-xl border border-border hover:border-sky-500/40 p-4 shadow-md transition-all cursor-pointer group flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-bold tracking-wider group-hover:text-sky-400 transition-colors">
              {t('dashboard.rackOccupancy')}
            </span>
            <div className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20 group-hover:bg-sky-500/20 transition-colors">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-white font-mono">{occupancyPercentage}%</span>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-sky-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>
        <div className="mt-2.5 pt-2 border-t border-border/60 text-xs text-slate-400">
          {t('dashboard.allocatedUnits', { used: occupiedRackUnits, total: totalRackUnits || 42 })}
        </div>
      </div>

      {/* 3. Low Stock Consumables Card */}
      <div
        onClick={() => navigateToView('inventory', { inventoryFilters: { stockLevel: 'low_stock' } })}
        className="bg-surface hover:bg-surface-elevated rounded-xl border border-border hover:border-amber-500/40 p-4 shadow-md transition-all cursor-pointer group flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-bold tracking-wider group-hover:text-amber-400 transition-colors">
              {t('dashboard.lowStockSkus')}
            </span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:bg-amber-500/20 transition-colors">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-white font-mono">{lowStockItemsCount} SKUs</span>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>
        <div className="mt-2.5 pt-2 border-t border-border/60 text-xs text-amber-400 font-medium truncate">
          {lowStockSummary}
        </div>
      </div>

      {/* 4. Warranty Alerts Card */}
      <div
        onClick={() => navigateToView('assets')}
        className="bg-surface hover:bg-surface-elevated rounded-xl border border-border hover:border-rose-500/40 p-4 shadow-md transition-all cursor-pointer group flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-bold tracking-wider group-hover:text-rose-400 transition-colors">
              {t('dashboard.warrantyAlerts')}
            </span>
            <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 group-hover:bg-rose-500/20 transition-colors">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-white font-mono">{warrantyAlertsCount} Units</span>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-rose-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>
        <div className="mt-2.5 pt-2 border-t border-border/60 text-xs text-rose-400 font-medium">
          {warrantyAlertsCount > 0 ? t('dashboard.warrantyNotice') : '✅ All hardware under warranty'}
        </div>
      </div>
    </div>
  );
};
