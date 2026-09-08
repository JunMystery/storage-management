import React from 'react';
import { Item } from '../../types';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { MetricStatCard } from '../../components/common/MetricStatCard';
import { DetailFieldGrid, DetailFieldItem } from '../../components/common/DetailFieldGrid';
import { ItemMovementHistory } from './ItemMovementHistory';
import {
  Boxes,
  ArrowUpDown,
  ShieldAlert,
  CheckCircle2,
  PackagePlus,
  PackageMinus,
  Tag,
  Scale,
  Package,
  Calendar,
  Network,
  AlertTriangle,
} from 'lucide-react';
import { formatStockQty, formatSpoolBreakdown } from '../../lib/formatUom';
import { useI18n } from '../../i18n/useI18n';

interface ItemDetailViewProps {
  item: Item;
  onBack: () => void;
  onAdjustStock: (item: Item) => void;
  onIssueStock?: (item: Item) => void;
  onIntakeStock?: (item: Item) => void;
}

export const ItemDetailView: React.FC<ItemDetailViewProps> = ({
  item,
  onBack,
  onAdjustStock,
  onIssueStock,
  onIntakeStock,
}) => {
  const { t, formatDate } = useI18n();
  const isLowStock = item.total_on_hand <= item.min_stock_alert && item.total_on_hand > 0;
  const isOutOfStock = item.total_on_hand <= 0;
  const maxCap = item.max_stock_level > 0 ? item.max_stock_level : Math.max(100, item.min_stock_alert * 3);
  const gaugePct = Math.min(100, Math.round((item.total_on_hand / maxCap) * 100));
  const spoolBreakdown = formatSpoolBreakdown(item.total_on_hand, item);

  const stockBadge = (
    <span
      className={'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border shadow-sm transition-all ' + (
        isOutOfStock
          ? 'bg-rose-500/10 text-rose-400 border-rose-500/30 shadow-rose-950/20'
          : isLowStock
          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-amber-950/20'
          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-emerald-950/20'
      )}
    >
      {isOutOfStock ? (
        <>
          <ShieldAlert className="w-3.5 h-3.5" /> {t('modules.inventory.lowStock')} (0)
        </>
      ) : isLowStock ? (
        <>
          <AlertTriangle className="w-3.5 h-3.5" /> {t('modules.inventory.lowStock')}
        </>
      ) : (
        <>
          <CheckCircle2 className="w-3.5 h-3.5" /> {t('modules.inventory.optimalStock')}
        </>
      )}
    </span>
  );

  return (
    <div className="space-y-4 animate-view-fade">
      <ViewHeaderBreadcrumbs
        onBack={onBack}
        backLabel={t('common.back')}
        breadcrumbs={[
          { label: t('modules.inventory.title'), onClick: onBack },
          { label: item.category_path || item.category || 'General' },
          { label: item.sku, isCurrent: true },
        ]}
        badge={stockBadge}
        actions={
          <div className="flex items-center gap-2">
            {onIntakeStock && (
              <button
                onClick={() => onIntakeStock(item)}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-950/40 active:scale-95 transition-all cursor-pointer"
              >
                <PackagePlus className="w-4 h-4" />
                <span>{t('modules.inventory.intakeStock')}</span>
              </button>
            )}
            {onIssueStock && (
              <button
                onClick={() => onIssueStock(item)}
                disabled={item.total_on_hand <= 0}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-md shadow-amber-950/40 active:scale-95 transition-all disabled:opacity-40 cursor-pointer"
              >
                <PackageMinus className="w-4 h-4" />
                <span>{t('modules.inventory.issueParts')}</span>
              </button>
            )}
            <button
              onClick={() => onAdjustStock(item)}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface text-foreground border border-border text-xs font-semibold shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <ArrowUpDown className="w-4 h-4 text-emerald-400" />
              <span>{t('modules.inventory.adjustStock')}</span>
            </button>
          </div>
        }
      />

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricStatCard
          label={t('inventory.totalUnitsOnHand')}
          value={formatStockQty(item.total_on_hand)}
          unit={item.unit_of_measure}
          variant={isOutOfStock ? 'rose' : isLowStock ? 'amber' : 'emerald'}
          icon={<Boxes className="w-4 h-4" />}
          subtext={spoolBreakdown || t('inventory.availableConsumptionDesc')}
        />
        <MetricStatCard
          label={t('inventory.stockGauge')}
          value={`${gaugePct}%`}
          variant="sky"
          icon={<Scale className="w-4 h-4" />}
          subtext={`${t('inventory.capCapacityDesc')}: ${maxCap} ${item.unit_of_measure}`}
        />
        <MetricStatCard
          label={t('inventory.minAlert')}
          value={formatStockQty(item.min_stock_alert)}
          unit={item.unit_of_measure}
          variant="amber"
          icon={<AlertTriangle className="w-4 h-4" />}
          subtext={t('inventory.replenishmentThresholdDesc')}
        />
        <MetricStatCard
          label={t('inventory.maxLevel')}
          value={item.max_stock_level > 0 ? formatStockQty(item.max_stock_level) : '∞'}
          unit={item.unit_of_measure}
          variant="slate"
          icon={<Package className="w-4 h-4" />}
          subtext={t('inventory.maxCapacityDesc')}
        />
      </div>

      {/* Visual Stock Level Progress Bar */}
      <div className="bg-surface border border-border rounded-2xl p-4 shadow-sm space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-300 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>{t('inventory.stockGauge')}: {item.total_on_hand} / {maxCap} {item.unit_of_measure}</span>
          </span>
          <span className="font-mono text-slate-400 text-[11px]">
            {t('inventory.minAlert')}: <span className="text-amber-400 font-bold">{item.min_stock_alert}</span>
          </span>
        </div>
        <div className="w-full h-3 bg-surface-elevated rounded-full overflow-hidden border border-border/60 relative">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isOutOfStock
                ? 'bg-rose-500'
                : isLowStock
                ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                : 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-md shadow-emerald-500/30'
            }`}
            style={{ width: `${Math.max(2, Math.min(100, gaugePct))}%` }}
          />
        </div>
      </div>

      {/* Specifications & Attributes */}
      <div className="bg-surface border border-border rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-2.5">
          <div className="flex items-center space-x-2">
            <Boxes className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-foreground">{t('inventory.specsProfileTitle')}</h2>
          </div>
          <span className="text-xs text-emerald-400 font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
            ID: {item.id}
          </span>
        </div>

        <DetailFieldGrid columns={3}>
          <DetailFieldItem label={t('inventory.sku')} value={item.sku} icon={<Tag className="w-3.5 h-3.5" />} isMono copyable />
          <DetailFieldItem label={t('inventory.itemName')} value={item.name} icon={<Boxes className="w-3.5 h-3.5" />} copyable />
          <DetailFieldItem label={t('inventory.category')} value={item.category_path || item.category || t('inventory.generalCategory')} icon={<Network className="w-3.5 h-3.5" />} />
          <DetailFieldItem label={t('inventory.unit')} value={item.unit_of_measure} icon={<Scale className="w-3.5 h-3.5" />} isMono />
          <DetailFieldItem
            label={t('inventory.spoolPackaging')}
            value={item.package_unit ? `${item.package_size} ${item.unit_of_measure} per ${item.package_unit}` : t('inventory.standardUnitTracking')}
            icon={<Package className="w-3.5 h-3.5" />}
          />
          <DetailFieldItem label={t('inventory.registeredAt')} value={formatDate(item.created_at)} icon={<Calendar className="w-3.5 h-3.5" />} />
        </DetailFieldGrid>
      </div>

      {/* Movement Ledger History */}
      <ItemMovementHistory itemId={item.id} itemSku={item.sku} />
    </div>
  );
};
