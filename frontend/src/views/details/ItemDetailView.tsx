import React from 'react';
import { Item } from '../../types';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { MetricStatCard } from '../../components/common/MetricStatCard';
import { DetailFieldGrid, DetailFieldItem } from '../../components/common/DetailFieldGrid';
import { ItemMovementHistory } from './ItemMovementHistory';
import { Boxes, ArrowUpDown, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface ItemDetailViewProps {
  item: Item;
  onBack: () => void;
  onAdjustStock: (item: Item) => void;
}

export const ItemDetailView: React.FC<ItemDetailViewProps> = ({ item, onBack, onAdjustStock }) => {
  const isLowStock = item.total_on_hand <= item.min_stock_alert && item.total_on_hand > 0;
  const isOutOfStock = item.total_on_hand <= 0;
  const maxCap = item.max_stock_level > 0 ? item.max_stock_level : 100;
  const gaugePct = Math.min(100, Math.round((item.total_on_hand / maxCap) * 100));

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
          <ShieldAlert className="w-3.5 h-3.5" /> Out of Stock
        </>
      ) : isLowStock ? (
        <>
          <ShieldAlert className="w-3.5 h-3.5" /> Low Stock Alert
        </>
      ) : (
        <>
          <CheckCircle2 className="w-3.5 h-3.5" /> Optimal Stock
        </>
      )}
    </span>
  );

  return (
    <div className="space-y-3.5 animate-view-fade">
      <ViewHeaderBreadcrumbs
        onBack={onBack}
        backLabel="Back to Inventory"
        breadcrumbs={[
          { label: 'Inventory Catalog', onClick: onBack },
          { label: item.category || 'General' },
          { label: item.sku, isCurrent: true },
        ]}
        badge={stockBadge}
        actions={
          <button
            onClick={() => onAdjustStock(item)}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md transition-all"
          >
            <ArrowUpDown className="w-4 h-4" />
            <span>Adjust Stock Balance</span>
          </button>
        }
      />

      {/* Primary KPI Summary Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricStatCard
          label="Total On Hand"
          value={item.total_on_hand}
          unit={item.unit_of_measure}
          variant={isOutOfStock ? 'rose' : isLowStock ? 'amber' : 'emerald'}
          subtext={gaugePct + '% of ' + maxCap + ' target max'}
        />
        <MetricStatCard
          label="Reserved Stock"
          value={item.total_reserved || 0}
          unit={item.unit_of_measure}
          variant="sky"
          subtext="Committed to work orders"
        />
        <MetricStatCard
          label="Min Alert Level"
          value={item.min_stock_alert}
          unit={item.unit_of_measure}
          variant="amber"
          subtext="Trigger replenishment threshold"
        />
        <MetricStatCard
          label="Target Max Level"
          value={item.max_stock_level || '∞'}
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
            <h2 className="text-sm font-semibold text-white">Item Specifications & Profile</h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">ID: {item.id}</span>
        </div>

        <DetailFieldGrid columns={3}>
          <DetailFieldItem label="SKU Code" value={item.sku} isMono copyable />
          <DetailFieldItem label="Item Name" value={item.name} copyable />
          <DetailFieldItem label="Category" value={item.category || 'General Consumables'} />
          <DetailFieldItem label="Unit of Measure" value={item.unit_of_measure} isMono />
          <DetailFieldItem label="Serialization" value={item.is_serialized ? 'Serialized Unique Assets' : 'Bulk Batch Stock'} />
          <DetailFieldItem label="Registered At" value={new Date(item.created_at).toLocaleDateString()} />
        </DetailFieldGrid>
      </div>

      {/* Movement Ledger History */}
      <ItemMovementHistory itemId={item.id} itemSku={item.sku} />
    </div>
  );
};
