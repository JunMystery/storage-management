import React, { useState } from 'react';
import { Item } from '../../types';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { ItemIdentityCard } from './item/ItemIdentityCard';
import { PropertyRow, PropertyGroup } from '../../components/common/PropertyRow';
import { ItemMovementHistory } from './ItemMovementHistory';
import { ItemLocationBalancesTable } from './item/ItemLocationBalancesTable';
import { ItemSerialsTab } from './item/ItemSerialsTab';
import {
  Boxes,
  ShieldAlert,
  CheckCircle2,
  Tag,
  Scale,
  Package,
  Calendar,
  Network,
  AlertTriangle,
  MapPin,
  History,
  Cpu,
  Key,
} from 'lucide-react';
import { formatSpoolBreakdown } from '../../lib/formatUom';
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
  const [activeTab, setActiveTab] = useState<'specs' | 'locations' | 'serials' | 'history'>('specs');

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
    { id: 'serials', label: t('details.tabSerials'), icon: Key },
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
          <ItemIdentityCard
            item={item}
            spoolBreakdown={spoolBreakdown}
            onIntakeStock={onIntakeStock}
            onIssueStock={onIssueStock}
            onAdjustStock={onAdjustStock}
          />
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

          {/* Tab 3: Serials & Keys */}
          {activeTab === 'serials' && (
            <ItemSerialsTab item={item} />
          )}

          {/* Tab 4: History */}
          {activeTab === 'history' && (
            <ItemMovementHistory itemId={item.id} itemSku={item.sku} />
          )}
        </div>
      </div>
    </div>
  );
};
