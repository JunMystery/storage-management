import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface InventoryKpiGridProps {
  totalSKUs: number;
  totalUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
}

export const InventoryKpiGrid: React.FC<InventoryKpiGridProps> = ({
  totalSKUs,
  totalUnits,
  lowStockCount,
  outOfStockCount,
}) => {
  const { t } = useI18n();

  return (
    <div className="kpi-grid">
      <div className="kpi-card">
        <div className="kpi-title">{t('inventory.totalSkus')}</div>
        <div className="kpi-value">{totalSKUs}</div>
        <span className="kpi-subtext">{t('inventory.activeCatalogDesc')}</span>
      </div>

      <div className="kpi-card">
        <div className="kpi-title">{t('inventory.totalUnitsOnHand')}</div>
        <div className="kpi-value">{totalUnits}</div>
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

      <div className={`bg-surface border rounded-xl p-3.5 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-default ${
        outOfStockCount > 0 ? 'border-rose-500/40 animate-glow-pulse' : 'border-border'
      }`}>
        <div className="text-xs text-rose-400 font-semibold uppercase tracking-wider">{t('inventory.outOfStock')}</div>
        <div className="text-2xl font-extrabold text-rose-400 mt-1.5 font-mono">{outOfStockCount}</div>
        <span className="text-[11px] text-rose-400/80 block mt-1">{t('inventory.immediateRestockDesc')}</span>
      </div>
    </div>
  );
};
