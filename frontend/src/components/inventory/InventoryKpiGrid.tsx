import React from 'react';
import { AlertTriangle, ArrowUpRight } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface InventoryKpiGridProps {
  totalSKUs: number;
  totalUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
  onNavigateToCatalog?: () => void;
}

export const InventoryKpiGrid: React.FC<InventoryKpiGridProps> = ({
  totalSKUs,
  totalUnits,
  lowStockCount,
  outOfStockCount,
  onNavigateToCatalog,
}) => {
  const { t } = useI18n();

  return (
    <div className="kpi-grid">
      <div className="kpi-card">
        <div className="kpi-title">{t('modules.inventory.inStockSkus')}</div>
        <div className="kpi-value font-mono">{totalSKUs}</div>
        <span className="kpi-subtext">{t('modules.inventory.inStockSkusDesc')}</span>
      </div>

      <div className="kpi-card">
        <div className="kpi-title">{t('inventory.totalUnitsOnHand')}</div>
        <div className="kpi-value font-mono">{totalUnits}</div>
        <span className="text-[11px] text-emerald-400 block mt-1">{t('inventory.allDepotsDesc')}</span>
      </div>

      <div className="bg-surface border border-amber-500/30 rounded-xl p-3.5 shadow-md hover:shadow-lg hover:shadow-amber-500/5 hover:-translate-y-0.5 transition-all duration-200 cursor-default">
        <div className="text-xs text-amber-400 font-semibold uppercase tracking-wider flex items-center space-x-1.5">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>{t('inventory.lowStockAlerts')}</span>
        </div>
        <div className="text-2xl font-extrabold text-amber-400 mt-1.5 font-mono">{lowStockCount}</div>
        <span className="text-[11px] text-amber-400/80 block mt-1">{t('inventory.reorderThresholdDesc')}</span>
      </div>

      <div
        onClick={onNavigateToCatalog}
        className={`bg-surface border rounded-xl p-3.5 shadow-md transition-all duration-200 ${
          outOfStockCount > 0 && onNavigateToCatalog
            ? 'border-rose-500/40 hover:border-rose-500/80 hover:-translate-y-0.5 cursor-pointer group'
            : 'border-border cursor-default'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="text-xs text-rose-400 font-semibold uppercase tracking-wider">{t('inventory.outOfStock')}</div>
          {outOfStockCount > 0 && onNavigateToCatalog && (
            <span className="text-[10px] text-slate-400 group-hover:text-rose-400 flex items-center gap-0.5 transition font-medium">
              <span>{t('modules.inventory.viewInCatalog')}</span>
              <ArrowUpRight className="w-3 h-3" />
            </span>
          )}
        </div>
        <div className="text-2xl font-extrabold text-rose-400 mt-1.5 font-mono">{outOfStockCount}</div>
        <span className="text-[11px] text-slate-400 block mt-1">
          {outOfStockCount > 0 ? t('modules.inventory.outOfStockCatalogHint') : t('inventory.immediateRestockDesc')}
        </span>
      </div>
    </div>
  );
};
