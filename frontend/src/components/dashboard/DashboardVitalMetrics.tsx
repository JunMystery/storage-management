import React from 'react';
import { Server, Layers, Package, AlertTriangle } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { useAppNavigation } from '../../context/NavigationContext';

export interface DashboardVitalMetricsProps {
  totalAssets: number;
  deployedAssets: number;
  inStockAssets: number;
  occupiedRackUnits: number;
  totalRackUnits: number;
  totalPowerWatts: number;
  totalItemsCount: number;
  lowStockItemsCount: number;
  pendingOrdersCount: number;
  activeAuditsCount: number;
}

export const DashboardVitalMetrics: React.FC<DashboardVitalMetricsProps> = ({
  totalAssets,
  deployedAssets,
  inStockAssets,
  occupiedRackUnits,
  totalRackUnits,
  totalPowerWatts,
  totalItemsCount,
  lowStockItemsCount,
  pendingOrdersCount,
  activeAuditsCount,
}) => {
  const { t } = useI18n();
  const { navigateToView } = useAppNavigation();

  const deployedPct = totalAssets > 0 ? ((deployedAssets / totalAssets) * 100).toFixed(1) : '0.0';
  const effectiveTotalRacks = totalRackUnits || 42;
  const occPct = effectiveTotalRacks > 0 ? ((occupiedRackUnits / effectiveTotalRacks) * 100).toFixed(1) : '0.0';
  const powerKw = (totalPowerWatts / 1000).toFixed(1);

  const healthyItemsCount = Math.max(0, totalItemsCount - lowStockItemsCount);
  const stockHealthyPct = totalItemsCount > 0 ? ((healthyItemsCount / totalItemsCount) * 100).toFixed(0) : '100';

  const totalUrgent = lowStockItemsCount + pendingOrdersCount + activeAuditsCount;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {/* Vital 1: Hardware Assets */}
      <div
        onClick={() => navigateToView('assets')}
        className="p-4 rounded-2xl bg-surface border border-border hover:border-emerald-500/40 transition shadow-sm space-y-2 cursor-pointer group"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-400 font-medium group-hover:text-emerald-400 transition-colors">
            {t('dashboard.hardwareAssets')}
          </span>
          <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Server className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-bold font-mono text-foreground">{deployedAssets}</span>
          <span className="text-xs font-mono text-slate-400">/ {totalAssets} {t('assets.title').toLowerCase()}</span>
        </div>
        <div className="space-y-1">
          <div className="w-full bg-surface-elevated h-1.5 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full transition-all duration-700" style={{ width: `${deployedPct}%` }} />
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>{t('dashboard.deployedPct', { count: deployedAssets, pct: deployedPct })}</span>
            <span>{t('dashboard.sparesCount', { count: inStockAssets })}</span>
          </div>
        </div>
      </div>

      {/* Vital 2: Rack Space & Power */}
      <div
        onClick={() => navigateToView('locations')}
        className="p-4 rounded-2xl bg-surface border border-border hover:border-sky-500/40 transition shadow-sm space-y-2 cursor-pointer group"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-400 font-medium group-hover:text-sky-400 transition-colors">
            {t('dashboard.rackSpaceAndPower')}
          </span>
          <span className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Layers className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-bold font-mono text-foreground">{occPct}%</span>
          <span className="text-xs font-mono text-slate-400">{t('dashboard.rackOccupiedRatio', { pct: occPct })}</span>
        </div>
        <div className="space-y-1">
          <div className="w-full bg-surface-elevated h-1.5 rounded-full overflow-hidden">
            <div className="bg-sky-500 h-full rounded-full transition-all duration-700" style={{ width: `${occPct}%` }} />
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>{t('dashboard.allocatedUnitsU', { used: occupiedRackUnits, total: effectiveTotalRacks })}</span>
            <span className="text-amber-400 font-semibold">{t('dashboard.totalPowerKw', { kw: powerKw })}</span>
          </div>
        </div>
      </div>

      {/* Vital 3: Stock Inventory */}
      <div
        onClick={() => navigateToView('inventory')}
        className="p-4 rounded-2xl bg-surface border border-border hover:border-purple-500/40 transition shadow-sm space-y-2 cursor-pointer group"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-400 font-medium group-hover:text-purple-400 transition-colors">
            {t('dashboard.stockInventory')}
          </span>
          <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Package className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-bold font-mono text-foreground">{totalItemsCount}</span>
          <span className="text-xs font-mono text-slate-400">SKUs</span>
        </div>
        <div className="space-y-1">
          <div className="w-full bg-surface-elevated h-1.5 rounded-full overflow-hidden">
            <div className="bg-purple-500 h-full rounded-full transition-all duration-700" style={{ width: `${stockHealthyPct}%` }} />
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>{totalItemsCount} {t('common.total').toLowerCase()}</span>
            <span className="text-emerald-400 font-semibold">{t('dashboard.stockHealthyPct', { pct: stockHealthyPct })}</span>
          </div>
        </div>
      </div>

      {/* Vital 4: Unified Urgent Action Queue */}
      <div
        className={`p-4 rounded-2xl bg-surface border transition shadow-sm space-y-2 ${
          totalUrgent > 0
            ? 'border-amber-500/40 hover:border-amber-500/60 bg-gradient-to-br from-amber-500/5 to-transparent'
            : 'border-border'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            {totalUrgent > 0 && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}
            {t('dashboard.actionQueueTitle')}
          </span>
          <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-bold font-mono text-amber-400">{totalUrgent}</span>
          <span className="text-xs font-medium text-slate-400">{t('dashboard.pendingTasksCount', { count: totalUrgent })}</span>
        </div>
        <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-1 border-t border-border/60">
          <span className="text-rose-400 font-semibold">{t('dashboard.lowStockCount', { count: lowStockItemsCount })}</span>
          <span className="text-amber-400">{t('dashboard.pendingOrdersCount', { count: pendingOrdersCount })}</span>
          <span className="text-sky-400">{t('dashboard.activeAuditsCount', { count: activeAuditsCount })}</span>
        </div>
      </div>
    </div>
  );
};
