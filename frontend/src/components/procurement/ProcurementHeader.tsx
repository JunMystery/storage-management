import React from 'react';
import { ShoppingCart, Plus, Inbox } from 'lucide-react';
import { Order } from '../../types';
import { useI18n } from '../../i18n/useI18n';

interface ProcurementHeaderProps {
  orders: Order[];
  activeFilter?: 'all' | 'active' | 'in_progress' | 'completed';
  onSelectFilter?: (filter: 'all' | 'active' | 'in_progress' | 'completed') => void;
  onOpenStagingDock?: () => void;
  onCreatePO?: () => void;
}

export const ProcurementHeader: React.FC<ProcurementHeaderProps> = ({
  orders,
  activeFilter = 'all',
  onSelectFilter,
  onOpenStagingDock,
  onCreatePO,
}) => {
  const { t } = useI18n();

  const activeOrders = orders.filter((o) => o.status !== 'completed' && o.status !== 'cancelled').length;
  const inTransit = orders.filter((o) => o.status === 'in_progress' || o.status === 'approved').length;
  const completed = orders.filter((o) => o.status === 'completed').length;



  const handleToggleFilter = (target: 'active' | 'in_progress' | 'completed') => {
    if (!onSelectFilter) return;
    onSelectFilter(activeFilter === target ? 'all' : target);
  };

  return (
    <div className="bg-surface border border-border rounded-2xl p-3.5 sm:p-4 shadow-xs backdrop-blur-sm space-y-3">
      {/* Top Row: Title, Subtitle & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <ShoppingCart className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-foreground tracking-tight">
              {t('procurement.title')}
            </h1>
            <p className="text-xs text-slate-400">
              {t('procurement.subtitle')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenStagingDock && (
            <button
              onClick={onOpenStagingDock}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-surface-elevated hover:bg-emerald-950/30 border border-border hover:border-emerald-500/40 text-emerald-400 shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Inbox className="w-3.5 h-3.5" />
              <span>{t('procurement.openStagingDock')}</span>
            </button>
          )}

          {onCreatePO && (
            <button
              onClick={onCreatePO}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs shadow-emerald-950/20 transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t('procurement.createOrder')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom Row: Ultra-Compact Dot Bullet List */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-slate-400 pt-2 border-t border-border/60">
        {/* 1. Active Orders */}
        <button
          type="button"
          onClick={() => handleToggleFilter('active')}
          className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
            activeFilter === 'active'
              ? 'bg-sky-500/15 text-sky-400 font-bold ring-1 ring-sky-500/30'
              : 'hover:text-foreground hover:bg-surface-elevated/60'
          }`}
          title={t('procurement.pendingFulfillment')}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0"></span>
          <span>{t('procurement.activeOrders')}:</span>
          <span className="font-mono font-bold text-foreground">
            {activeOrders} <span className="text-[10px] font-sans font-normal text-slate-400">{t('procurement.poShort')}</span>
          </span>
        </button>

        <span className="text-slate-600 select-none hidden sm:inline">•</span>

        {/* 2. In Transit */}
        <button
          type="button"
          onClick={() => handleToggleFilter('in_progress')}
          className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
            activeFilter === 'in_progress'
              ? 'bg-amber-500/15 text-amber-400 font-bold ring-1 ring-amber-500/30'
              : 'hover:text-amber-400 hover:bg-surface-elevated/60'
          }`}
          title={t('procurement.onDeliveryRoute')}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0"></span>
          <span>{t('procurement.inProgressShipments')}:</span>
          <span className="font-mono font-bold text-amber-400">
            {inTransit} <span className="text-[10px] font-sans font-normal text-slate-400">{t('procurement.dispatchShort')}</span>
          </span>
        </button>

        <span className="text-slate-600 select-none hidden sm:inline">•</span>

        {/* 3. Completed */}
        <button
          type="button"
          onClick={() => handleToggleFilter('completed')}
          className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
            activeFilter === 'completed'
              ? 'bg-emerald-500/15 text-emerald-400 font-bold ring-1 ring-emerald-500/30'
              : 'hover:text-emerald-400 hover:bg-surface-elevated/60'
          }`}
          title={t('procurement.fullyStocked')}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
          <span>{t('procurement.completedPOs')}:</span>
          <span className="font-mono font-bold text-emerald-400">
            {completed} <span className="text-[10px] font-sans font-normal text-slate-400">{t('procurement.fulfillment')}</span>
          </span>
        </button>


      </div>
    </div>
  );
};
