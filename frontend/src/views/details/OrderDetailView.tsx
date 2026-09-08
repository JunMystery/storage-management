import React from 'react';
import { Order } from '../../types';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { MetricStatCard } from '../../components/common/MetricStatCard';
import { DetailFieldGrid, DetailFieldItem } from '../../components/common/DetailFieldGrid';
import { StatusBadge } from '../../components/common/StatusBadge';
import { OrderItemsTable } from './OrderItemsTable';
import {
  ShoppingBag,
  CheckCircle,
  PackageCheck,
  FileText,
  Hash,
  MapPin,
  User,
  Clock,
  Calendar,
  CreditCard,
  Activity,
  Boxes,
  DollarSign,
  Truck,
  ArrowRight,
} from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface OrderDetailViewProps {
  order: Order;
  onBack: () => void;
  onApprove: (id: string) => void;
  onReceive: (order: Order) => void;
}

export const OrderDetailView: React.FC<OrderDetailViewProps> = ({
  order,
  onBack,
  onApprove,
  onReceive,
}) => {
  const { t, formatDate, formatCurrency } = useI18n();
  const lineItems = order.items || [];
  const totalRequested = lineItems.reduce((acc, i) => acc + (i.quantity_requested || 0), 0);
  const totalFulfilled = lineItems.reduce((acc, i) => acc + (i.quantity_fulfilled || 0), 0);
  const totalValuation = lineItems.reduce(
    (acc, i) => acc + (i.subtotal || i.unit_price * (i.quantity_fulfilled || i.quantity_requested) || 0),
    0
  );

  const isCompleted = order.status === 'completed';
  const isPending = order.status === 'pending_approval';
  const orderTypeLabel = order.order_type === 'inbound_po' ? t('procurement.inboundPo') : t('procurement.outboundDispatch');

  // Lifecycle steps calculation
  const getStepStatus = (stepIndex: number) => {
    if (order.status === 'cancelled') return 'cancelled';
    const statusOrder: Record<string, number> = {
      draft: 0,
      pending_approval: 0,
      approved: 1,
      in_transit: 2,
      partially_received: 2,
      completed: 3,
    };
    const currentStep = statusOrder[order.status] ?? 0;
    if (currentStep > stepIndex) return 'completed';
    if (currentStep === stepIndex) return 'current';
    return 'upcoming';
  };

  const lifecycleSteps = [
    { label: t('audits.pending'), subtext: t('procurement.pendingFulfillment') },
    { label: t('procurement.approveOrder'), subtext: t('procurement.inProgressShipments') },
    { label: t('procurement.fulfillment'), subtext: t('procurement.receiveLineItems') },
    { label: t('procurement.completedPOs'), subtext: t('procurement.fullyStocked') },
  ];

  return (
    <div className="space-y-4 animate-view-fade">
      <ViewHeaderBreadcrumbs
        onBack={onBack}
        backLabel={t('common.back')}
        breadcrumbs={[
          { label: t('nav.procurement'), onClick: onBack },
          { label: orderTypeLabel },
          { label: order.order_number, isCurrent: true },
        ]}
        badge={<StatusBadge status={order.status} />}
        actions={
          <div className="flex items-center space-x-2">
            {isPending && (
              <button
                onClick={() => onApprove(order.id)}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-sky-900/30 transition-all active:scale-95"
              >
                <CheckCircle className="w-4 h-4" />
                <span>{t('procurement.approveOrder')}</span>
              </button>
            )}
            {!isCompleted && (
              <button
                onClick={() => onReceive(order)}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-900/30 transition-all active:scale-95"
              >
                <PackageCheck className="w-4 h-4" />
                <span>{t('procurement.receiveItem')}</span>
              </button>
            )}
          </div>
        }
      />

      {/* Lifecycle Progress Stepper */}
      <div className="bg-surface/80 backdrop-blur-md border border-border/80 rounded-2xl p-4 sm:p-5 shadow-lg shadow-black/20">
        <div className="flex items-center justify-between mb-3 border-b border-border/60 pb-2.5">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-semibold text-white tracking-wide uppercase">{t('details.orderLifecycle')}</h3>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            {totalFulfilled} / {totalRequested} {t('procurement.skusUnit')}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 relative">
          {lifecycleSteps.map((step, idx) => {
            const status = getStepStatus(idx);
            const isDone = status === 'completed';
            const isCurr = status === 'current';

            return (
              <div
                key={idx}
                className={`relative flex flex-col p-3 rounded-xl border transition-all duration-300 ${
                  isCurr
                    ? 'bg-sky-500/10 border-sky-500/40 ring-1 ring-sky-500/20'
                    : isDone
                    ? 'bg-emerald-500/5 border-emerald-500/30'
                    : 'bg-surface-elevated/40 border-border/50 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isDone
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : isCurr
                        ? 'bg-sky-500 text-white shadow-md shadow-sky-500/30 animate-pulse'
                        : 'bg-slate-800 text-slate-400 border border-border'
                    }`}
                  >
                    {isDone ? <CheckCircle className="w-3.5 h-3.5" /> : idx + 1}
                  </div>
                  {idx < lifecycleSteps.length - 1 && (
                    <ArrowRight className="hidden sm:block w-3.5 h-3.5 text-slate-600" />
                  )}
                </div>
                <span className={`text-xs font-semibold ${isCurr ? 'text-sky-300' : isDone ? 'text-emerald-300' : 'text-slate-400'}`}>
                  {step.label}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{step.subtext}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <MetricStatCard
          label={t('common.status')}
          value={order.status.replace(/_/g, ' ')}
          variant={isCompleted ? 'emerald' : isPending ? 'amber' : 'sky'}
          subtext={t('procurement.lifecycleSubtext')}
          icon={<Activity className="w-4 h-4 text-sky-400" />}
        />
        <MetricStatCard
          label={t('procurement.itemsCount')}
          value={lineItems.length}
          unit={t('procurement.skusUnit')}
          variant="slate"
          subtext={t('procurement.pcsReceived').replace('{fulfilled}', String(totalFulfilled)).replace('{requested}', String(totalRequested))}
          icon={<Boxes className="w-4 h-4 text-slate-400" />}
        />
        <MetricStatCard
          label={t('procurement.totalCost')}
          value={formatCurrency(totalValuation)}
          variant="emerald"
          subtext={t('procurement.valuationSubtext')}
          icon={<DollarSign className="w-4 h-4 text-emerald-400" />}
        />
        <MetricStatCard
          label={t('procurement.orderType')}
          value={order.order_type === 'inbound_po' ? t('procurement.inboundPo') : t('procurement.outboundRma')}
          variant="sky"
          subtext={t('procurement.routingSubtext')}
          icon={<Truck className="w-4 h-4 text-cyan-400" />}
        />
      </div>

      {/* Specifications & Metadata */}
      <div className="bg-surface/90 backdrop-blur-sm border border-border rounded-2xl p-4 sm:p-5 shadow-md space-y-3.5">
        <div className="flex items-center space-x-2 border-b border-border/80 pb-2.5">
          <ShoppingBag className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-white tracking-wide">{t('details.tabOverview')}</h2>
        </div>

        <DetailFieldGrid columns={3}>
          <DetailFieldItem label={t('procurement.orderNumber')} value={order.order_number} isMono copyable icon={<FileText className="w-3.5 h-3.5 text-sky-400" />} />
          <DetailFieldItem label={t('procurement.orderType')} value={<StatusBadge status={order.order_type} size="sm" />} icon={<ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />} />
          <DetailFieldItem label={t('common.notes')} value={order.reference_ticket || t('common.none')} isMono copyable icon={<Hash className="w-3.5 h-3.5 text-indigo-400" />} />
          <DetailFieldItem label={t('transactions.destination')} value={order.target_location_id || '-'} isMono icon={<MapPin className="w-3.5 h-3.5 text-purple-400" />} />
          <DetailFieldItem label={t('transactions.operator')} value={order.assigned_user_id || t('common.notSpecified')} isMono icon={<User className="w-3.5 h-3.5 text-amber-400" />} />
          <DetailFieldItem label={t('procurement.approveOrder')} value={order.approved_by_user_id || t('audits.pending')} isMono icon={<CheckCircle className="w-3.5 h-3.5 text-emerald-400" />} />
          <DetailFieldItem label={t('transactions.timestamp')} value={formatDate(order.created_at)} icon={<Clock className="w-3.5 h-3.5 text-slate-400" />} />
          <DetailFieldItem label={t('common.update')} value={formatDate(order.updated_at)} icon={<Calendar className="w-3.5 h-3.5 text-slate-400" />} />
          <DetailFieldItem label={t('procurement.invoices')} value={order.invoice_id || t('common.none')} isMono icon={<CreditCard className="w-3.5 h-3.5 text-sky-400" />} />
        </DetailFieldGrid>

        {order.notes && (
          <div className="p-3.5 rounded-xl bg-surface-elevated/50 border border-border/80 space-y-1">
            <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block">
              {t('procurement.instructionsNotes')}
            </span>
            <p className="text-xs text-slate-200 leading-relaxed">{order.notes}</p>
          </div>
        )}
      </div>

      {/* Line Items Table */}
      <OrderItemsTable items={lineItems} />
    </div>
  );
};
