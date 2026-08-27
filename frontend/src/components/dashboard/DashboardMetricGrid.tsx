import React from 'react';
import { AlertTriangle, ArrowUpRight, ShieldAlert } from 'lucide-react';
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

  const occNum = parseFloat(occupancyPercentage) || 0;
  const occOffset = Math.max(0, 283 - (283 * Math.min(100, occNum)) / 100);

  const deployedPct = totalAssets > 0 ? (deployedAssets / totalAssets) * 100 : 0;
  const assetOffset = Math.max(0, 283 - (283 * Math.min(100, deployedPct)) / 100);

  return (
    <div className="kpi-grid">
      {/* 1. Total Assets with Circular Ring */}
      <div
        onClick={() => navigateToView('assets')}
        className="kpi-card-interactive hover:border-emerald-500/40"
      >
        <div>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider group-hover:text-emerald-400 transition-colors">
              {t('dashboard.totalAssets')}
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
            <svg className="w-11 h-11 shrink-0" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" stroke="currentColor" className="text-surface-elevated" strokeWidth="8" fill="none" />
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="#10B981"
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
                strokeDasharray="283"
                strokeDashoffset={assetOffset}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
          </div>
        </div>

        <div className="mt-2.5 pt-2 border-t border-border/60 flex items-center gap-1.5 text-xs">
          <span className="badge-emerald">
            {t('dashboard.activeCount', { count: deployedAssets })}
          </span>
          <span className="badge-purple">
            {t('dashboard.sparesCount', { count: inStockAssets })}
          </span>
        </div>
      </div>

      {/* 2. Rack Occupancy with Circular Ring */}
      <div
        onClick={() => navigateToView('locations')}
        className="kpi-card-interactive hover:border-sky-500/40"
      >
        <div>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider group-hover:text-sky-400 transition-colors">
              {t('dashboard.rackOccupancy')}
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
            <svg className="w-11 h-11 shrink-0" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" stroke="currentColor" className="text-surface-elevated" strokeWidth="8" fill="none" />
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="#0EA5E9"
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
                strokeDasharray="283"
                strokeDashoffset={occOffset}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
          </div>
        </div>

        <div className="mt-2.5 pt-2 border-t border-border/60 text-[11px] text-slate-400">
          {t('dashboard.availableCapacityU', { count: totalRackUnits - occupiedRackUnits })}
        </div>
      </div>

      {/* 3. Low Stock Alerts */}
      <div
        onClick={() => navigateToView('inventory')}
        className={`kpi-card-interactive ${
          lowStockItemsCount > 0 ? 'border-amber-500/40 hover:border-amber-500/60' : 'border-border'
        }`}
      >
        <div>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider group-hover:text-amber-400 transition-colors flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span>{t('dashboard.lowStockSkus')}</span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-amber-400 font-mono">{lowStockItemsCount}</div>
            <div className="text-[10px] text-amber-400/80 font-medium mt-0.5 truncate">
              {lowStockSummary}
            </div>
          </div>
        </div>

        <div className="mt-2.5 pt-2 border-t border-border/60 text-[11px] text-slate-400">
          {lowStockItemsCount === 0 ? t('dashboard.optimalSupply') : t('dashboard.reorderThresholdReached')}
        </div>
      </div>

      {/* 4. Lifecycle & Warranty */}
      <div
        onClick={() => navigateToView('assets')}
        className={`kpi-card-interactive ${
          warrantyAlertsCount > 0 ? 'border-rose-500/40 hover:border-rose-500/60' : 'border-border'
        }`}
      >
        <div>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider group-hover:text-rose-400 transition-colors flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              <span>{t('dashboard.warrantyAlerts')}</span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-rose-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-foreground font-mono">{warrantyAlertsCount}</div>
            <div className="text-[10px] text-slate-400 font-medium mt-0.5">
              {t('dashboard.expiring90Days')}
            </div>
          </div>
        </div>

        <div className="mt-2.5 pt-2 border-t border-border/60 text-[11px] text-slate-400">
          {warrantyAlertsCount === 0 ? t('dashboard.allWarrantiesValid') : t('dashboard.reviewAgreements')}
        </div>
      </div>
    </div>
  );
};
