import React from 'react';
import { ArrowUpRight, Zap, Layers, Server, Package, ShoppingCart } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { useAppNavigation } from '../../context/NavigationContext';

export interface DashboardMetricGridProps {
  totalAssets: number;
  deployedAssets: number;
  inStockAssets: number;
  occupancyPercentage: string;
  occupiedRackUnits: number;
  totalRackUnits: number;
  totalPowerWatts: number;
  lowStockItemsCount: number;
  totalItemsCount: number;
  pendingOrdersCount: number;
  activeAuditsCount: number;
}

export const DashboardMetricGrid: React.FC<DashboardMetricGridProps> = ({
  totalAssets,
  deployedAssets,
  inStockAssets,
  occupancyPercentage,
  occupiedRackUnits,
  totalRackUnits,
  totalPowerWatts,
  lowStockItemsCount,
  totalItemsCount,
  pendingOrdersCount,
  activeAuditsCount,
}) => {
  const { t } = useI18n();
  const { navigateToView } = useAppNavigation();

  const occNum = parseFloat(occupancyPercentage) || 0;
  const occOffset = Math.max(0, 283 - (283 * Math.min(100, occNum)) / 100);
  const deployedPct = totalAssets > 0 ? (deployedAssets / totalAssets) * 100 : 0;
  const assetOffset = Math.max(0, 283 - (283 * Math.min(100, deployedPct)) / 100);
  const powerKw = (totalPowerWatts / 1000).toFixed(1);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
      {/* 1. Hardware Assets */}
      <div
        onClick={() => navigateToView('assets')}
        className="kpi-card-interactive hover:border-emerald-500/40 cursor-pointer p-4 rounded-2xl bg-surface border border-border transition-all hover:shadow-lg group flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider group-hover:text-emerald-400 transition-colors flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t('dashboard.totalAssets')}</span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
          <div className="mt-2 flex items-end justify-between">
            <div>
              <div className="text-2xl font-black text-foreground font-mono">{totalAssets}</div>
              <div className="text-[10px] text-emerald-400 font-semibold mt-0.5">
                {t('dashboard.deployedPct', { count: deployedAssets, pct: deployedPct.toFixed(0) })}
              </div>
            </div>
            <svg className="w-10 h-10 shrink-0" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" stroke="currentColor" className="text-surface-elevated" strokeWidth="9" fill="none" />
              <circle
                cx="50" cy="50" r="45" stroke="#10B981" strokeWidth="9" fill="none" strokeLinecap="round"
                transform="rotate(-90 50 50)" strokeDasharray="283" strokeDashoffset={assetOffset}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
          </div>
        </div>
        <div className="mt-2.5 pt-2 border-t border-border/60 flex items-center gap-1.5 text-[11px]">
          <span className="badge-emerald">{t('dashboard.activeCount', { count: deployedAssets })}</span>
          <span className="badge-purple">{t('dashboard.sparesCount', { count: inStockAssets })}</span>
        </div>
      </div>

      {/* 2. Rack Occupancy */}
      <div
        onClick={() => navigateToView('locations')}
        className="kpi-card-interactive hover:border-sky-500/40 cursor-pointer p-4 rounded-2xl bg-surface border border-border transition-all hover:shadow-lg group flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider group-hover:text-sky-400 transition-colors flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-sky-400" />
              <span>{t('dashboard.rackOccupancy')}</span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
          <div className="mt-2 flex items-end justify-between">
            <div>
              <div className="text-2xl font-black text-foreground font-mono">{occupancyPercentage}%</div>
              <div className="text-[10px] text-sky-400 font-semibold mt-0.5">
                {t('dashboard.allocatedUnitsU', { used: occupiedRackUnits, total: totalRackUnits || 42 })}
              </div>
            </div>
            <svg className="w-10 h-10 shrink-0" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" stroke="currentColor" className="text-surface-elevated" strokeWidth="9" fill="none" />
              <circle
                cx="50" cy="50" r="45" stroke="#0EA5E9" strokeWidth="9" fill="none" strokeLinecap="round"
                transform="rotate(-90 50 50)" strokeDasharray="283" strokeDashoffset={occOffset}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
          </div>
        </div>
        <div className="mt-2.5 pt-2 border-t border-border/60 text-[11px] text-slate-400">
          {t('dashboard.availableCapacityU', { count: Math.max(0, totalRackUnits - occupiedRackUnits) })}
        </div>
      </div>

      {/* 3. Power Consumption */}
      <div
        onClick={() => navigateToView('assets')}
        className="kpi-card-interactive hover:border-amber-500/40 cursor-pointer p-4 rounded-2xl bg-surface border border-border transition-all hover:shadow-lg group flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider group-hover:text-amber-400 transition-colors flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>{t('dashboard.powerConsumption')}</span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-amber-400 font-mono">{powerKw} <span className="text-xs font-normal text-slate-400">kW</span></div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              {t('dashboard.totalPowerKw', { kw: powerKw })}
            </div>
          </div>
        </div>
        <div className="mt-2.5 pt-2 border-t border-border/60 text-[11px] text-slate-400 flex items-center justify-between">
          <span>{totalPowerWatts.toLocaleString()} W</span>
          <span className="text-emerald-400 font-mono text-[10px] uppercase">{t('assets.active')}</span>
        </div>
      </div>

      {/* 4. Consumable Inventory */}
      <div
        onClick={() => navigateToView('inventory')}
        className={`kpi-card-interactive cursor-pointer p-4 rounded-2xl bg-surface border transition-all hover:shadow-lg group flex flex-col justify-between ${
          lowStockItemsCount > 0 ? 'border-amber-500/40 hover:border-amber-500/60' : 'border-border hover:border-border-subtle'
        }`}
      >
        <div>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider group-hover:text-purple-400 transition-colors flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-purple-400" />
              <span>{t('inventory.title')}</span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-purple-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-foreground font-mono">{totalItemsCount} <span className="text-xs font-normal text-slate-400">SKUs</span></div>
            <div className={`text-[10px] font-semibold mt-0.5 ${lowStockItemsCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {lowStockItemsCount > 0 ? t('dashboard.reorderThresholdReached') : t('dashboard.optimalSupply')}
            </div>
          </div>
        </div>
        <div className="mt-2.5 pt-2 border-t border-border/60 text-[11px] text-slate-400 flex items-center justify-between">
          <span>{t('dashboard.lowStockSkus')}</span>
          <span className={`font-mono font-bold ${lowStockItemsCount > 0 ? 'text-amber-400' : 'text-slate-400'}`}>{lowStockItemsCount}</span>
        </div>
      </div>

      {/* 5. Procurement & Audits */}
      <div
        onClick={() => navigateToView('procurement')}
        className="kpi-card-interactive hover:border-teal-500/40 cursor-pointer p-4 rounded-2xl bg-surface border border-border transition-all hover:shadow-lg group flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider group-hover:text-teal-400 transition-colors flex items-center gap-1.5">
              <ShoppingCart className="w-3.5 h-3.5 text-teal-400" />
              <span>{t('dashboard.procurementPipeline')}</span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-teal-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-foreground font-mono">{pendingOrdersCount}</div>
            <div className="text-[10px] text-teal-400 font-medium mt-0.5">
              {t('dashboard.pendingOrders', { count: pendingOrdersCount })}
            </div>
          </div>
        </div>
        <div className="mt-2.5 pt-2 border-t border-border/60 text-[11px] text-slate-400 flex items-center justify-between">
          <span>{t('audits.title')}</span>
          <span className="font-mono font-bold text-sky-400">{activeAuditsCount}</span>
        </div>
      </div>
    </div>
  );
};
