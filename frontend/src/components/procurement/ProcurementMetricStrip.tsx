import React from 'react';
import { ShoppingCart, Truck, CheckCircle2, DollarSign } from 'lucide-react';
import { Order } from '../../types';
import { useI18n } from '../../i18n/useI18n';

interface ProcurementMetricStripProps {
  orders: Order[];
  activeFilter?: 'all' | 'active' | 'in_progress' | 'completed';
  onSelectFilter?: (filter: 'all' | 'active' | 'in_progress' | 'completed') => void;
}

export const ProcurementMetricStrip: React.FC<ProcurementMetricStripProps> = ({
  orders,
  activeFilter = 'all',
  onSelectFilter,
}) => {
  const { t, formatCurrency } = useI18n();
  const activeOrders = orders.filter((o) => o.status !== 'completed' && o.status !== 'cancelled').length;
  const inTransit = orders.filter((o) => o.status === 'in_progress' || o.status === 'approved').length;
  const completed = orders.filter((o) => o.status === 'completed').length;

  const totalSpend = orders.reduce((acc, o) => {
    const orderSum = (o.items || []).reduce(
      (sum, it) => sum + (it.quantity_requested || 0) * (it.unit_price || 0),
      0
    );
    return acc + orderSum;
  }, 0);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {/* Active Orders */}
      <button
        type="button"
        onClick={() => onSelectFilter && onSelectFilter(activeFilter === 'active' ? 'all' : 'active')}
        className={`text-left p-3.5 rounded-2xl bg-surface border transition-all duration-200 group relative overflow-hidden shadow-sm ${
          activeFilter === 'active'
            ? 'border-sky-500/80 ring-2 ring-sky-500/20 shadow-sky-950/20'
            : 'border-border hover:border-sky-500/40 hover:-translate-y-0.5'
        }`}
      >
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-[10px] uppercase font-bold tracking-wider">{t('procurement.activeOrders')}</span>
          <div className="p-1 rounded-lg bg-sky-500/10 text-sky-400 group-hover:scale-110 transition-transform">
            <ShoppingCart className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="text-xl font-black font-mono mt-1 text-foreground">
          {activeOrders} <span className="text-xs text-slate-400 font-sans font-normal">{t('procurement.poShort')}</span>
        </div>
        <span className="text-[10px] text-sky-400 block mt-1">{t('procurement.pendingFulfillment')}</span>
      </button>

      {/* In Transit */}
      <button
        type="button"
        onClick={() => onSelectFilter && onSelectFilter(activeFilter === 'in_progress' ? 'all' : 'in_progress')}
        className={`text-left p-3.5 rounded-2xl bg-surface border transition-all duration-200 group relative overflow-hidden shadow-sm ${
          activeFilter === 'in_progress'
            ? 'border-amber-500/80 ring-2 ring-amber-500/20 shadow-amber-950/20'
            : 'border-border hover:border-amber-500/40 hover:-translate-y-0.5'
        }`}
      >
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-[10px] uppercase font-bold tracking-wider">{t('procurement.inProgressShipments')}</span>
          <div className="p-1 rounded-lg bg-amber-500/10 text-amber-400 group-hover:scale-110 transition-transform">
            <Truck className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="text-xl font-black font-mono mt-1 text-amber-400">
          {inTransit} <span className="text-xs text-slate-400 font-sans font-normal">{t('procurement.dispatchShort')}</span>
        </div>
        <span className="text-[10px] text-amber-400/80 block mt-1">{t('procurement.onDeliveryRoute')}</span>
      </button>

      {/* Completed */}
      <button
        type="button"
        onClick={() => onSelectFilter && onSelectFilter(activeFilter === 'completed' ? 'all' : 'completed')}
        className={`text-left p-3.5 rounded-2xl bg-surface border transition-all duration-200 group relative overflow-hidden shadow-sm ${
          activeFilter === 'completed'
            ? 'border-emerald-500/80 ring-2 ring-emerald-500/20 shadow-emerald-950/20'
            : 'border-border hover:border-emerald-500/40 hover:-translate-y-0.5'
        }`}
      >
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-[10px] uppercase font-bold tracking-wider">{t('procurement.completedPOs')}</span>
          <div className="p-1 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="text-xl font-black font-mono mt-1 text-emerald-400">
          {completed} <span className="text-xs text-slate-400 font-sans font-normal">{t('procurement.fulfillment')}</span>
        </div>
        <span className="text-[10px] text-emerald-400/80 block mt-1">{t('procurement.fullyStocked')}</span>
      </button>

      {/* Total Spend */}
      <div className="p-3.5 rounded-2xl bg-surface border border-border shadow-sm group">
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-[10px] uppercase font-bold tracking-wider">{t('procurement.totalSpendValue')}</span>
          <div className="p-1 rounded-lg bg-emerald-500/10 text-emerald-400">
            <DollarSign className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="text-xl font-black font-mono mt-1 text-emerald-400">
          {formatCurrency(totalSpend)}
        </div>
        <span className="text-[10px] text-slate-400 block mt-1">{t('procurement.committedCost')}</span>
      </div>
    </div>
  );
};
