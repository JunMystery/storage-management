import React, { useState } from 'react';
import { Item } from '../../types';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { PropertyRow, PropertyGroup } from '../../components/common/PropertyRow';
import { ItemMovementHistory } from './ItemMovementHistory';
import { ItemLocationBalancesTable } from './item/ItemLocationBalancesTable';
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
  MapPin,
  History,
  Cpu,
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
  const [activeTab, setActiveTab] = useState<'specs' | 'locations' | 'history'>('specs');

  const isLowStock = item.total_on_hand <= item.min_stock_alert && item.total_on_hand > 0;
  const isOutOfStock = item.total_on_hand <= 0;
  const maxCap = item.max_stock_level > 0 ? item.max_stock_level : Math.max(100, item.min_stock_alert * 3);
  const gaugePct = Math.min(100, Math.round((item.total_on_hand / maxCap) * 100));
  const spoolBreakdown = formatSpoolBreakdown(item.total_on_hand, item);

  const stockBadge = (
    <span
      className={'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border shadow-sm transition-all ' + (
        isOutOfStock
          ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
          : isLowStock
          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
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

  const tabs = [
    { id: 'specs', label: t('details.tabSpecs'), icon: Cpu },
    { id: 'locations', label: t('details.tabLocations'), icon: MapPin },
    { id: 'history', label: t('details.tabAuditTrail'), icon: History },
  ];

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
      />

      {/* Master-Detail Split Pane (35% Left / 65% Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 35% Column: Sticky Master Identity & Actions */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-4">
          <div className="bg-surface border border-border rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-start space-x-3.5">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                <Boxes className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  {item.category_path || item.category || 'SKU'}
                </span>
                <h2 className="text-base font-bold text-amber-400 font-mono truncate">{item.sku}</h2>
                <p className="text-xs text-slate-300 font-medium truncate mt-0.5">{item.name}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-border/60 space-y-2.5">
              <div className="flex justify-between items-baseline">
                <span className="text-[10px] uppercase font-semibold text-slate-400">{t('inventory.totalUnitsOnHand')}</span>
                <span className="font-mono font-bold text-lg text-emerald-400">
                  {formatStockQty(item.total_on_hand)} <span className="text-xs text-slate-400 font-normal">{item.unit_of_measure}</span>
                </span>
              </div>
              {spoolBreakdown && (
                <p className="text-[11px] text-slate-400 font-mono">{spoolBreakdown}</p>
              )}
              <div className="flex justify-between items-baseline border-t border-border/40 pt-2">
                <span className="text-[10px] uppercase font-semibold text-slate-400">{t('inventory.minAlert')}</span>
                <span className="font-mono font-bold text-xs text-amber-400">
                  {formatStockQty(item.min_stock_alert)} {item.unit_of_measure}
                </span>
              </div>
            </div>

            {/* Quick Action Buttons Stack */}
            <div className="pt-2 border-t border-border/60 space-y-2">
              {onIntakeStock && (
                <button
                  onClick={() => onIntakeStock(item)}
                  className="w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-950/30 active:scale-98 transition-all cursor-pointer"
                >
                  <PackagePlus className="w-4 h-4" />
                  <span>{t('modules.inventory.intakeStock')}</span>
                </button>
              )}
              {onIssueStock && (
                <button
                  onClick={() => onIssueStock(item)}
                  disabled={item.total_on_hand <= 0}
                  className="w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-md shadow-amber-950/30 active:scale-98 transition-all disabled:opacity-40 cursor-pointer"
                >
                  <PackageMinus className="w-4 h-4" />
                  <span>{t('modules.inventory.issueParts')}</span>
                </button>
              )}
              <button
                onClick={() => onAdjustStock(item)}
                className="w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-xl bg-surface-elevated hover:bg-surface text-foreground border border-border text-xs font-semibold shadow-sm active:scale-98 transition-all cursor-pointer"
              >
                <ArrowUpDown className="w-4 h-4 text-emerald-400" />
                <span>{t('modules.inventory.adjustStock')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right 65% Column: Tabs & Detailed Panels */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex border-b border-border/80 text-xs font-semibold bg-surface/60 backdrop-blur-md p-1 rounded-xl gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 py-2 px-3 flex items-center justify-center space-x-2 rounded-lg transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-emerald-500 text-white shadow-sm font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-surface-elevated'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab 1: Specs & Stock Gauge */}
          {activeTab === 'specs' && (
            <div className="space-y-4">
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

              <PropertyGroup title={t('inventory.specsProfileTitle')} icon={<Boxes className="w-4 h-4" />}>
                <PropertyRow label={t('inventory.sku')} value={item.sku} icon={<Tag className="w-3.5 h-3.5" />} isMono copyable />
                <PropertyRow label={t('inventory.itemName')} value={item.name} icon={<Boxes className="w-3.5 h-3.5" />} copyable />
                <PropertyRow label={t('inventory.category')} value={item.category_path || item.category || t('inventory.generalCategory')} icon={<Network className="w-3.5 h-3.5" />} />
                <PropertyRow label={t('inventory.unit')} value={item.unit_of_measure} icon={<Scale className="w-3.5 h-3.5" />} isMono />
                <PropertyRow
                  label={t('inventory.spoolPackaging')}
                  value={item.package_unit ? `${item.package_size} ${item.unit_of_measure} per ${item.package_unit}` : t('inventory.standardUnitTracking')}
                  icon={<Package className="w-3.5 h-3.5" />}
                />
                <PropertyRow label={t('inventory.registeredAt')} value={formatDate(item.created_at)} icon={<Calendar className="w-3.5 h-3.5" />} />
              </PropertyGroup>
            </div>
          )}

          {/* Tab 2: Locations Distribution */}
          {activeTab === 'locations' && (
            <ItemLocationBalancesTable item={item} />
          )}

          {/* Tab 3: History */}
          {activeTab === 'history' && (
            <ItemMovementHistory itemId={item.id} itemSku={item.sku} />
          )}
        </div>
      </div>
    </div>
  );
};
