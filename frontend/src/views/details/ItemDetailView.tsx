import React from 'react';
import { Item } from '../../types';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { MetricStatCard } from '../../components/common/MetricStatCard';
import { DetailFieldGrid, DetailFieldItem } from '../../components/common/DetailFieldGrid';
import { ItemMovementHistory } from './ItemMovementHistory';
import { Boxes, ArrowUpDown, ShieldAlert, CheckCircle2, PackagePlus, PackageMinus } from 'lucide-react';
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
  const { t } = useI18n();
  const isLowStock = item.total_on_hand <= item.min_stock_alert && item.total_on_hand > 0;
  const isOutOfStock = item.total_on_hand <= 0;
  const maxCap = item.max_stock_level > 0 ? item.max_stock_level : 100;
  const gaugePct = Math.min(100, Math.round((item.total_on_hand / maxCap) * 100));
  const spoolBreakdown = formatSpoolBreakdown(item.total_on_hand, item);

  const stockBadge = (
    <span
      className={'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ' + (
        isOutOfStock
          ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
          : isLowStock
          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
      )}
    >
      {isOutOfStock ? (
        <>
          <ShieldAlert className="w-3.5 h-3.5" /> {t('modules.inventory.lowStock')}
        </>
      ) : isLowStock ? (
        <>
          <ShieldAlert className="w-3.5 h-3.5" /> {t('modules.inventory.lowStock')}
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
          { label: item.category || 'General' },
          { label: item.sku, isCurrent: true },
        ]}
        badge={stockBadge}
        actions={
          <div className="flex items-center gap-2">
            {onIntakeStock && (
              <button
                onClick={() => onIntakeStock(item)}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md active:scale-95 transition-all"
              >
                <PackagePlus className="w-4 h-4" />
                <span>{t('modules.inventory.intakeStock')}</span>
              </button>
            )}
            {onIssueStock && (
              <button
                onClick={() => onIssueStock(item)}
                disabled={item.total_on_hand <= 0}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-md active:scale-95 transition-all disabled:opacity-40"
              >
                <PackageMinus className="w-4 h-4" />
                <span>{t('modules.inventory.issueParts')}</span>
              </button>
            )}
            <button
              onClick={() => onAdjustStock(item)}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface text-foreground border border-border text-xs font-semibold shadow-sm active:scale-95 transition-all"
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
          label={t('modules.inventory.totalOnHand')}
          value={formatStockQty(item.total_on_hand)}
          unit={item.unit_of_measure}
          variant={isOutOfStock ? 'rose' : isLowStock ? 'amber' : 'emerald'}
          subtext={spoolBreakdown || 'Available for consumption'}
        />
        <MetricStatCard
          label={t('modules.inventory.stockLevelPct')}
          value={`${gaugePct}%`}
          variant="sky"
          subtext={`Cap capacity: ${maxCap} ${item.unit_of_measure}`}
        />
        <MetricStatCard
          label={t('modules.inventory.minAlert')}
          value={formatStockQty(item.min_stock_alert)}
          unit={item.unit_of_measure}
          variant="amber"
          subtext="Trigger replenishment threshold"
        />
        <MetricStatCard
          label={t('modules.inventory.maxLevel')}
          value={item.max_stock_level > 0 ? formatStockQty(item.max_stock_level) : '∞'}
          unit={item.unit_of_measure}
          variant="slate"
          subtext="Maximum shelf capacity limit"
        />
      </div>

      {/* Specifications & Attributes */}
      <div className="bg-surface border border-border rounded-xl p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-2.5">
          <div className="flex items-center space-x-2">
            <Boxes className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-foreground">Item Specifications & Profile</h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">ID: {item.id}</span>
        </div>

        <DetailFieldGrid columns={3}>
          <DetailFieldItem label={t('modules.inventory.sku')} value={item.sku} isMono copyable />
          <DetailFieldItem label={t('modules.inventory.itemName')} value={item.name} copyable />
          <DetailFieldItem label={t('modules.inventory.category')} value={item.category || 'General'} />
          <DetailFieldItem label={t('modules.inventory.unit')} value={item.unit_of_measure} isMono />
          <DetailFieldItem
            label="Spool / Packaging"
            value={item.package_unit ? `${item.package_size} ${item.unit_of_measure} per ${item.package_unit}` : 'Standard Unit Tracking'}
          />
          <DetailFieldItem label="Registered At" value={new Date(item.created_at).toLocaleDateString()} />
        </DetailFieldGrid>
      </div>

      {/* Movement Ledger History */}
      <ItemMovementHistory itemId={item.id} itemSku={item.sku} />
    </div>
  );
};
