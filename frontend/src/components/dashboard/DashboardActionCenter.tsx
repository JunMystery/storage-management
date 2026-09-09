import React, { useState } from 'react';
import { AlertTriangle, ShieldCheck, ArrowRight, Package, ShoppingCart, ClipboardList } from 'lucide-react';
import { Item, Asset, Order } from '../../types';
import { CycleCount } from '../../types/audit';
import { useI18n } from '../../i18n/useI18n';
import { useAppNavigation } from '../../context/NavigationContext';

export interface DashboardActionCenterProps {
  lowStockItems: Item[];
  warrantyAssets?: Asset[];
  pendingOrders: Order[];
  activeAudits: CycleCount[];
}

type ActionTab = 'stock' | 'orders' | 'audits';

export const DashboardActionCenter: React.FC<DashboardActionCenterProps> = ({
  lowStockItems,
  pendingOrders,
  activeAudits,
}) => {
  const { t } = useI18n();
  const { navigateToView } = useAppNavigation();
  const [activeTab, setActiveTab] = useState<ActionTab>('stock');

  const totalUrgent = lowStockItems.length + pendingOrders.length + activeAudits.length;

  return (
    <div className="bg-surface rounded-2xl border border-border p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center space-x-2">
          <AlertTriangle className={`w-4 h-4 ${totalUrgent > 0 ? 'text-amber-400' : 'text-emerald-400'}`} />
          <h3 className="font-bold text-foreground text-sm">{t('dashboard.actionCenterTitle')}</h3>
        </div>
        {totalUrgent > 0 ? (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            {totalUrgent} PENDING
          </span>
        ) : (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            OK
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 border-b border-border/80 pb-1 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('stock')}
          className={`px-2.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition ${
            activeTab === 'stock'
              ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
              : 'text-slate-400 hover:text-foreground'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>{t('dashboard.stockAlertsTab', { count: lowStockItems.length })}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`px-2.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition ${
            activeTab === 'orders'
              ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
              : 'text-slate-400 hover:text-foreground'
          }`}
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          <span>{t('dashboard.ordersTab', { count: pendingOrders.length })}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('audits')}
          className={`px-2.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition ${
            activeTab === 'audits'
              ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
              : 'text-slate-400 hover:text-foreground'
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5" />
          <span>{t('dashboard.auditsTab', { count: activeAudits.length })}</span>
        </button>
      </div>

      {/* Content */}
      <div className="space-y-2.5 min-h-[170px]">
        {activeTab === 'stock' && (
          <>
            {lowStockItems.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-2">
                <ShieldCheck className="w-8 h-8 text-emerald-400/80" />
                <span>{t('dashboard.optimalSupply')}</span>
              </div>
            ) : (
              lowStockItems.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-surface-elevated/70 border border-rose-500/20 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-mono font-bold text-foreground truncate">{item.name}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {t('dashboard.currentStockAlert', {
                        stock: `${item.total_on_hand} ${item.unit_of_measure}`,
                        min: item.min_stock_alert,
                      })}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateToView('inventory')}
                    className="shrink-0 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition flex items-center gap-1 shadow-sm"
                  >
                    <span>{t('dashboard.createPoAction')}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ))
            )}
          </>
        )}

        {activeTab === 'orders' && (
          <>
            {pendingOrders.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-2">
                <ShieldCheck className="w-8 h-8 text-emerald-400/80" />
                <span>{t('dashboard.noActiveAlerts')}</span>
              </div>
            ) : (
              pendingOrders.slice(0, 3).map((order) => (
                <div
                  key={order.id}
                  className="p-3 rounded-xl bg-surface-elevated/70 border border-amber-500/20 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-mono font-bold text-amber-400 truncate">{order.order_number}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                      {order.reference_ticket || order.notes || order.order_type}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateToView('procurement')}
                    className="shrink-0 px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-semibold transition flex items-center gap-1 shadow-sm"
                  >
                    <span>{t('dashboard.reviewOrderAction')}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ))
            )}
          </>
        )}

        {activeTab === 'audits' && (
          <>
            {activeAudits.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-2">
                <ShieldCheck className="w-8 h-8 text-emerald-400/80" />
                <span>{t('dashboard.noActiveAlerts')}</span>
              </div>
            ) : (
              activeAudits.slice(0, 3).map((audit) => (
                <div
                  key={audit.id}
                  className="p-3 rounded-xl bg-surface-elevated/70 border border-sky-500/20 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-mono font-bold text-sky-400 truncate">{audit.count_number}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                      {audit.location_name || audit.scope_type || 'Warehouse'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateToView('audits')}
                    className="shrink-0 px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-semibold transition flex items-center gap-1 shadow-sm"
                  >
                    <span>{t('dashboard.continueAuditAction')}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
};
