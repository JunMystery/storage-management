import React from 'react';
import { ShoppingCart, Plus, FileText, Inbox } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface ProcurementHeaderProps {
  activeTab: 'orders' | 'invoices';
  onSelectTab: (tab: 'orders' | 'invoices') => void;
  onOpenStagingDock: () => void;
  onCreatePO: () => void;
}

export const ProcurementHeader: React.FC<ProcurementHeaderProps> = ({
  activeTab,
  onSelectTab,
  onOpenStagingDock,
  onCreatePO,
}) => {
  const { t } = useI18n();

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-surface border border-border rounded-2xl p-4 shadow-md backdrop-blur-sm">
      <div>
        <h1 className="text-xl font-bold text-foreground tracking-tight flex items-center space-x-2.5">
          <ShoppingCart className="w-5 h-5 text-emerald-400" />
          <span>{t('procurement.title')}</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          {t('procurement.subtitle')}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Direct link to Staging Intake Dock */}
        <button
          onClick={onOpenStagingDock}
          className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md shadow-emerald-950/20 transition-all active:scale-95 group"
        >
          <Inbox className="w-4 h-4 group-hover:animate-bounce" />
          <span>{t('procurement.openStagingDock')}</span>
        </button>

        {/* Tab buttons */}
        <div className="flex bg-surface-elevated p-1 rounded-xl border border-border text-xs">
          <button
            onClick={() => onSelectTab('orders')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeTab === 'orders'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'text-slate-400 hover:text-foreground'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>{t('procurement.purchaseOrders')}</span>
          </button>
          <button
            onClick={() => onSelectTab('invoices')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeTab === 'invoices'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'text-slate-400 hover:text-foreground'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{t('procurement.invoices')}</span>
          </button>
        </div>

        {/* Direct Create PO Button */}
        <button
          onClick={onCreatePO}
          className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/20 transition-all active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t('procurement.createOrder')}</span>
        </button>
      </div>
    </div>
  );
};
