import React from 'react';
import { ShoppingCart, Truck, CheckCircle2, DollarSign } from 'lucide-react';
import { Order } from '../../types';
import { useI18n } from '../../i18n/useI18n';

interface ProcurementMetricStripProps {
  orders: Order[];
}

export const ProcurementMetricStrip: React.FC<ProcurementMetricStripProps> = ({ orders }) => {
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
    <div className="kpi-grid">
      <div className="kpi-card">
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-[10px] uppercase font-bold tracking-wider">{t('procurement.activeOrders')}</span>
          <ShoppingCart className="w-3.5 h-3.5 text-sky-400" />
        </div>
        <div className="kpi-value">{activeOrders} {t('procurement.poShort')}</div>
        <span className="text-[10px] text-sky-400 block mt-1">{t('procurement.pendingFulfillment')}</span>
      </div>

      <div className="kpi-card">
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-[10px] uppercase font-bold tracking-wider">{t('procurement.inProgressShipments')}</span>
          <Truck className="w-3.5 h-3.5 text-amber-400" />
        </div>
        <div className="text-2xl font-black text-amber-400 font-mono mt-1.5">{inTransit} {t('procurement.dispatchShort')}</div>
        <span className="text-[10px] text-amber-400/80 block mt-1">{t('procurement.onDeliveryRoute')}</span>
      </div>

      <div className="kpi-card">
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-[10px] uppercase font-bold tracking-wider">{t('procurement.completedPOs')}</span>
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        </div>
        <div className="text-2xl font-black text-emerald-400 font-mono mt-1.5">{completed} {t('procurement.fulfillment')}</div>
        <span className="text-[10px] text-emerald-400/80 block mt-1">{t('procurement.fullyStocked')}</span>
      </div>

      <div className="kpi-card">
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-[10px] uppercase font-bold tracking-wider">{t('procurement.totalSpendValue')}</span>
          <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
        </div>
        <div className="kpi-value">
          {formatCurrency(totalSpend)}
        </div>
        <span className="kpi-subtext">{t('procurement.committedCost')}</span>
      </div>
    </div>
  );
};
