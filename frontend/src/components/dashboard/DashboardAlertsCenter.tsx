import React from 'react';
import { AlertTriangle, ShieldCheck, ShieldAlert, ArrowUpRight, Clock, ClipboardList } from 'lucide-react';
import { Item, Asset, Order } from '../../types';
import { CycleCount } from '../../types/audit';
import { useI18n } from '../../i18n/useI18n';
import { useAppNavigation } from '../../context/NavigationContext';

interface DashboardAlertsCenterProps {
  lowStockItems: Item[];
  warrantyAssets: Asset[];
  pendingOrders: Order[];
  activeAudits: CycleCount[];
}

export const DashboardAlertsCenter: React.FC<DashboardAlertsCenterProps> = ({
  lowStockItems,
  warrantyAssets,
  pendingOrders,
  activeAudits,
}) => {
  const { t, formatDate } = useI18n();
  const { navigateToView } = useAppNavigation();

  const totalAlerts =
    lowStockItems.length + warrantyAssets.length + pendingOrders.length + activeAudits.length;

  return (
    <div className="bg-surface rounded-2xl border border-border p-4 sm:p-5 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center space-x-2">
            <AlertTriangle className={`w-4 h-4 ${totalAlerts > 0 ? 'text-amber-400' : 'text-emerald-400'}`} />
            <h3 className="font-bold text-foreground tracking-wide text-sm">{t('dashboard.alertsCenter')}</h3>
          </div>
          {totalAlerts > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              {totalAlerts}
            </span>
          )}
        </div>

        <div className="mt-3.5 space-y-2">
          {totalAlerts === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-2">
              <ShieldCheck className="w-8 h-8 text-emerald-400/80" />
              <span>{t('dashboard.noActiveAlerts')}</span>
            </div>
          ) : (
            <>
              {/* Critical Low Stock */}
              {lowStockItems.slice(0, 2).map((item) => (
                <div
                  key={item.id}
                  onClick={() => navigateToView('inventory')}
                  className="p-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/20 text-xs flex items-center justify-between transition cursor-pointer group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="font-semibold text-foreground truncate">{item.name}</span>
                    <span className="font-mono text-[10px] text-amber-400 shrink-0">({item.total_on_hand} {item.unit_of_measure})</span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 shrink-0" />
                </div>
              ))}

              {/* Warranty Expirations */}
              {warrantyAssets.slice(0, 2).map((asset) => (
                <div
                  key={asset.id}
                  onClick={() => navigateToView('assets')}
                  className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/20 text-xs flex items-center justify-between transition cursor-pointer group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span className="font-mono font-bold text-rose-400 truncate">{asset.asset_tag}</span>
                    <span className="text-slate-400 truncate">{asset.manufacturer} {asset.model_name}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">{formatDate(asset.warranty_expiry)}</span>
                </div>
              ))}

              {/* Pending Orders */}
              {pendingOrders.slice(0, 1).map((order) => (
                <div
                  key={order.id}
                  onClick={() => navigateToView('procurement')}
                  className="p-2.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/15 border border-sky-500/20 text-xs flex items-center justify-between transition cursor-pointer group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Clock className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span className="font-mono font-bold text-sky-400 truncate">{order.order_number}</span>
                    <span className="text-slate-400 truncate">{order.reference_ticket || order.notes || order.order_type}</span>
                  </div>
                  <span className="text-[10px] uppercase font-semibold text-sky-400">{t('lifecycle.approval')}</span>
                </div>
              ))}

              {/* Active Audits */}
              {activeAudits.slice(0, 1).map((audit) => (
                <div
                  key={audit.id}
                  onClick={() => navigateToView('audits')}
                  className="p-2.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/15 border border-purple-500/20 text-xs flex items-center justify-between transition cursor-pointer group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <ClipboardList className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                    <span className="font-mono font-bold text-purple-400 truncate">{audit.count_number}</span>
                    <span className="text-slate-400 truncate">{audit.location_name || 'Warehouse'}</span>
                  </div>
                  <span className="text-[10px] uppercase font-semibold text-purple-400">{audit.status}</span>
                </div>
              ))}
            </>
          )}
        </div>
      </div>

      <div className="pt-3 mt-3 border-t border-border flex items-center justify-between text-[11px] text-slate-400">
        <span className="truncate">{t('dashboard.telemetryNotice')}</span>
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 ml-2" />
      </div>
    </div>
  );
};
