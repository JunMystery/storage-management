import React from 'react';
import { Boxes, FileText, History } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';

interface POTabsBarProps {
  activeTab: 'items' | 'invoices' | 'audit';
  setActiveTab: (tab: 'items' | 'invoices' | 'audit') => void;
  itemsCount: number;
  invoicesCount: number;
}

export const POTabsBar: React.FC<POTabsBarProps> = ({
  activeTab,
  setActiveTab,
  itemsCount,
  invoicesCount,
}) => {
  const { t } = useI18n();

  const tabs = [
    { id: 'items' as const, label: `${t('procurement.lineItems')} (${itemsCount})`, icon: Boxes },
    { id: 'invoices' as const, label: `${t('procurement.vendorInvoices')} (${invoicesCount})`, icon: FileText },
    { id: 'audit' as const, label: t('procurement.activityHistory'), icon: History },
  ];

  return (
    <div className="flex border-b border-border/80 text-xs font-semibold bg-surface/60 backdrop-blur-md p-1 rounded-xl gap-1 w-full">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 px-3 flex items-center justify-center space-x-2 rounded-lg transition-all duration-150 cursor-pointer ${
              isActive
                ? 'bg-sky-500 text-white shadow-xs font-bold'
                : 'text-slate-400 hover:text-white hover:bg-surface-elevated'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};
