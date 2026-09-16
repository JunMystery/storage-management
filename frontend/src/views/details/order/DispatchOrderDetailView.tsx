import React, { useState } from 'react';
import { Order } from '../../../types';
import { ViewHeaderBreadcrumbs } from '../../../components/common/ViewHeaderBreadcrumbs';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { LifecycleStepper, LifecycleStep } from '../../../components/common/LifecycleStepper';
import { LocationBreadcrumbDisplay } from '../../../components/common/LocationBreadcrumbDisplay';
import { PropertyRow, PropertyGroup } from '../../../components/common/PropertyRow';
import { OrderItemsTable } from '../OrderItemsTable';
import {
  Truck,
  CheckCircle,
  PackageCheck,
  FileText,
  Boxes,
  Printer,
  Calendar,
  Clock,
  User,
  History,
} from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';

interface DispatchOrderDetailViewProps {
  order: Order;
  onBack: () => void;
  onApprove: (id: string) => void;
  onDispatch?: (order: Order) => void;
}

export const DispatchOrderDetailView: React.FC<DispatchOrderDetailViewProps> = ({
  order,
  onBack,
  onApprove,
  onDispatch,
}) => {
  const { t, formatDate } = useI18n();
  const [activeTab, setActiveTab] = useState<'items' | 'logistics' | 'audit'>('items');

  const lineItems = order.items || [];
  const totalRequested = lineItems.reduce((acc, i) => acc + (i.quantity_requested || 0), 0);
  const totalFulfilled = lineItems.reduce((acc, i) => acc + (i.quantity_fulfilled || 0), 0);
  const fulfillPct = totalRequested > 0 ? Math.round((totalFulfilled / totalRequested) * 100) : 0;

  const isPending = order.status === 'pending_approval';
  const isApproved = order.status === 'approved';

  const getStepStatus = (stepIndex: number) => {
    if (order.status === 'cancelled') return 'cancelled';
    const statusMap: Record<string, number> = {
      draft: 0,
      pending_approval: 0,
      approved: 1,
      in_transit: 2,
      partially_received: 2,
      completed: 3,
    };
    const current = statusMap[order.status] ?? 0;
    if (current > stepIndex) return 'completed';
    if (current === stepIndex) return 'current';
    return 'upcoming';
  };

  const lifecycleSteps: LifecycleStep[] = [
    { label: t('details.lifecycleDraft'), subtext: t('audits.pending'), status: getStepStatus(0) },
    { label: t('details.lifecycleApproved'), subtext: t('procurement.inProgressShipments'), status: getStepStatus(1) },
    { label: t('details.lifecycleInTransit'), subtext: t('transactions.relocation'), status: getStepStatus(2) },
    { label: t('details.lifecycleDelivered'), subtext: t('details.lifecycleCompleted'), status: getStepStatus(3) },
  ];

  const tabs = [
    { id: 'items', label: t('details.tabItems'), icon: Boxes },
    { id: 'logistics', label: t('details.tabLogistics'), icon: Truck },
    { id: 'audit', label: t('details.tabAudit'), icon: History },
  ];

  return (
    <div className="space-y-4 animate-view-fade">
      <ViewHeaderBreadcrumbs
        onBack={onBack}
        backLabel={t('common.back')}
        breadcrumbs={[
          { label: t('nav.procurement'), onClick: onBack },
          { label: t('procurement.outboundDispatch') },
          { label: order.order_number, isCurrent: true },
        ]}
        badge={<StatusBadge status={order.status} />}
        actions={
          <button
            onClick={() => window.print()}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface text-slate-300 hover:text-white border border-border text-xs font-semibold shadow-sm transition-all"
          >
            <Printer className="w-3.5 h-3.5 text-slate-400" />
            <span>{t('details.printSlip')}</span>
          </button>
        }
      />

      {/* Master-Detail Split Pane (35% Left / 65% Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 35% Column: Sticky Summary & Actions */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-4">
          <div className="bg-surface border border-border rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-start space-x-3.5">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                <Truck className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  {t('procurement.outboundDispatch')}
                </span>
                <h2 className="text-base font-bold text-foreground font-mono truncate">{order.order_number}</h2>
                <div className="mt-1">
                  <StatusBadge status={order.status} size="sm" />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-border/60 space-y-2.5">
              <div className="flex justify-between items-baseline">
                <span className="text-[10px] uppercase font-semibold text-slate-400">{t('details.fulfillProgress')}</span>
                <span className="font-mono font-bold text-xs text-amber-400">{fulfillPct}% ({totalFulfilled}/{totalRequested})</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-1">{t('procurement.targetLocation')}</span>
                <LocationBreadcrumbDisplay locationId={order.target_location_id} />
              </div>
              <div className="flex justify-between items-baseline border-t border-border/40 pt-2">
                <span className="text-[10px] uppercase font-semibold text-slate-400">{t('procurement.referenceTicket')}</span>
                <span className="font-mono text-xs text-foreground font-bold">{order.reference_ticket || t('common.na')}</span>
              </div>
            </div>

            {/* Action Buttons Stack */}
            <div className="pt-2 border-t border-border/60 space-y-2">
              {isPending && (
                <button
                  onClick={() => onApprove(order.id)}
                  className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-amber-900/30 transition-all active:scale-98 cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{t('procurement.approveOrder')}</span>
                </button>
              )}
              {isApproved && onDispatch && (
                <button
                  onClick={() => onDispatch(order)}
                  className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-900/30 transition-all active:scale-98 cursor-pointer"
                >
                  <PackageCheck className="w-4 h-4" />
                  <span>{t('procurement.outboundDispatch')}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right 65% Column: Stepper & Tab Contents */}
        <div className="lg:col-span-8 space-y-4">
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
                      ? 'bg-amber-500 text-white shadow-sm font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-surface-elevated'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab 1: Line Items Table */}
          {activeTab === 'items' && (
            <OrderItemsTable items={lineItems} />
          )}

          {/* Tab 2: Logistics & Destination Profile */}
          {activeTab === 'logistics' && (
            <div className="space-y-4">
              <PropertyGroup title={t('details.shippingInfo')} icon={<Truck className="w-4 h-4 text-amber-400" />}>
                <PropertyRow label={t('procurement.targetLocation')} value={<LocationBreadcrumbDisplay locationId={order.target_location_id} />} />
                <PropertyRow label={t('procurement.referenceTicket')} value={order.reference_ticket} icon={<FileText className="w-3.5 h-3.5" />} copyable />
                <PropertyRow label={t('transactions.timestamp')} value={formatDate(order.created_at)} icon={<Calendar className="w-3.5 h-3.5" />} />
              </PropertyGroup>

              {order.notes && (
                <div className="bg-surface border border-border rounded-2xl p-4 shadow-sm space-y-2">
                  <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block">{t('common.notes')}</span>
                  <p className="text-xs text-foreground bg-surface-elevated/60 p-3 rounded-xl border border-border/80 font-mono leading-relaxed">{order.notes}</p>
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Audit Signatures */}
          {activeTab === 'audit' && (
            <PropertyGroup title={t('details.auditSignatures')} icon={<Clock className="w-4 h-4 text-emerald-400" />}>
              <PropertyRow label={t('procurement.assignedUser')} value={order.assigned_user_id} icon={<User className="w-3.5 h-3.5" />} />
              <PropertyRow label={t('procurement.approvedBy')} value={order.approved_by_user_id || t('audits.pending')} icon={<CheckCircle className="w-3.5 h-3.5" />} />
            </PropertyGroup>
          )}
        </div>
      </div>
    </div>
  );
};
