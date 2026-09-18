import React, { useMemo } from 'react';
import { ViewHeaderBreadcrumbs } from '../../../components/common/ViewHeaderBreadcrumbs';
import { LifecycleStepper, LifecycleStep, StepState } from '../../../components/common/LifecycleStepper';
import { OrderItem } from '../../../types';
import { Boxes, FileText, History, Printer } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';

export const calculatePOTotals = (items: OrderItem[] = []) => {
  const totalRequested = items.reduce((acc, i) => acc + (i.quantity_requested || 0), 0);
  const totalFulfilled = items.reduce((acc, i) => acc + (i.quantity_fulfilled || 0), 0);
  const fulfillPct = totalRequested > 0 ? Math.round((totalFulfilled / totalRequested) * 100) : 0;
  const totalValuation = items.reduce(
    (acc, i) => acc + (i.subtotal || (i.unit_price || 0) * (i.quantity_requested || 0)),
    0
  );
  return { totalRequested, totalFulfilled, fulfillPct, totalValuation };
};

interface PODetailHeaderProps {
  orderNumber: string;
  status: string;
  onBack: () => void;
  activeTab: 'items' | 'invoices' | 'audit';
  setActiveTab: (tab: 'items' | 'invoices' | 'audit') => void;
  itemsCount: number;
  invoicesCount: number;
}

export const PODetailHeader: React.FC<PODetailHeaderProps> = ({
  orderNumber,
  status,
  onBack,
  activeTab,
  setActiveTab,
  itemsCount,
  invoicesCount,
}) => {
  const { t } = useI18n();

  const lifecycleSteps: LifecycleStep[] = useMemo(() => {
    const statusOrder: Record<string, number> = {
      draft: 0,
      pending_approval: 1,
      approved: 2,
      in_progress: 3,
      completed: 4,
    };
    const curIdx = statusOrder[status] ?? 0;
    const getStatus = (idx: number): StepState =>
      status === 'cancelled'
        ? 'cancelled'
        : curIdx > idx
        ? 'completed'
        : curIdx === idx
        ? 'current'
        : 'upcoming';
    return [
      { label: t('lifecycle.draft'), status: getStatus(0) },
      { label: t('lifecycle.approval'), status: getStatus(1) },
      { label: t('lifecycle.ordered'), status: getStatus(2) },
      { label: t('lifecycle.receiving'), status: getStatus(3) },
      { label: t('lifecycle.completed'), status: getStatus(4) },
    ];
  }, [status, t]);

  const tabs = [
    { id: 'items', label: `${t('procurement.lineItems')} (${itemsCount})`, icon: Boxes },
    { id: 'invoices', label: `${t('procurement.vendorInvoices')} (${invoicesCount})`, icon: FileText },
    { id: 'audit', label: t('procurement.activityHistory'), icon: History },
  ];

  return (
    <>
      <ViewHeaderBreadcrumbs
        breadcrumbs={[
          { label: t('procurement.ordersTab'), onClick: onBack },
          { label: orderNumber, isCurrent: true },
        ]}
        onBack={onBack}
        actions={
          <button
            onClick={() => window.print()}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-surface border border-border rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-surface-elevated transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t('procurement.printPo')}</span>
          </button>
        }
      />

      <LifecycleStepper steps={lifecycleSteps} />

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
                  ? 'bg-sky-500 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-surface-elevated'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </>
  );
};
