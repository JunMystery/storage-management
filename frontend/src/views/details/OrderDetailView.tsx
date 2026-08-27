import React from 'react';
import { Order } from '../../types';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { MetricStatCard } from '../../components/common/MetricStatCard';
import { DetailFieldGrid, DetailFieldItem } from '../../components/common/DetailFieldGrid';
import { StatusBadge } from '../../components/common/StatusBadge';
import { OrderItemsTable } from './OrderItemsTable';
import { ShoppingBag, CheckCircle, PackageCheck } from 'lucide-react';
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
  const totalValuation = lineItems.reduce((acc, i) => acc + (i.subtotal || (i.unit_price * (i.quantity_fulfilled || i.quantity_requested)) || 0), 0);

  const isCompleted = order.status === 'completed';
  const isPending = order.status === 'pending_approval';
  const orderTypeLabel = order.order_type === 'inbound_po' ? 'Inbound Purchase Order' : 'Outbound Dispatch';

  return (
    <div className="space-y-3.5 animate-view-fade">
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
                className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all"
              >
                <CheckCircle className="w-4 h-4" />
                <span>{t('procurement.approveOrder')}</span>
              </button>
            )}
            {!isCompleted && (
              <button
                onClick={() => onReceive(order)}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-900/30 transition-all"
              >
                <PackageCheck className="w-4 h-4" />
                <span>{t('procurement.receiveItem')}</span>
              </button>
            )}
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <MetricStatCard
          label={t('common.status')}
          value={order.status.replace(/_/g, ' ')}
          variant={isCompleted ? 'emerald' : isPending ? 'amber' : 'sky'}
          subtext="Current workflow lifecycle state"
        />
        <MetricStatCard
          label={t('procurement.itemsCount')}
          value={lineItems.length}
          unit="SKUs"
          variant="slate"
          subtext={`${totalFulfilled} of ${totalRequested} pcs received`}
        />
        <MetricStatCard
          label={t('procurement.totalCost')}
          value={formatCurrency(totalValuation)}
          variant="emerald"
          subtext="Cumulative line item valuation"
        />
        <MetricStatCard
          label={t('procurement.orderType')}
          value={order.order_type === 'inbound_po' ? t('procurement.inboundPo') : t('procurement.outboundRma')}
          variant="sky"
          subtext="Logistics routing direction"
        />
      </div>

      {/* Specifications & Metadata */}
      <div className="bg-surface border border-border rounded-xl p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center space-x-2 border-b border-border pb-2.5">
          <ShoppingBag className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-white">{t('details.tabOverview')}</h2>
        </div>

        <DetailFieldGrid columns={3}>
          <DetailFieldItem label={t('procurement.orderNumber')} value={order.order_number} isMono copyable />
          <DetailFieldItem label={t('procurement.orderType')} value={<StatusBadge status={order.order_type} size="sm" />} />
          <DetailFieldItem label={t('common.notes')} value={order.reference_ticket || t('common.none')} isMono copyable />
          <DetailFieldItem label={t('transactions.destination')} value={order.target_location_id || '-'} isMono />
          <DetailFieldItem label={t('transactions.operator')} value={order.assigned_user_id || 'Unassigned'} isMono />
          <DetailFieldItem label={t('procurement.approveOrder')} value={order.approved_by_user_id || t('audits.pending')} isMono />
          <DetailFieldItem label={t('transactions.timestamp')} value={formatDate(order.created_at)} />
          <DetailFieldItem label={t('common.update')} value={formatDate(order.updated_at)} />
          <DetailFieldItem label={t('procurement.invoices')} value={order.invoice_id || t('common.none')} isMono />
        </DetailFieldGrid>

        {order.notes && (
          <div className="p-3 rounded-xl bg-surface-elevated/40 border border-border space-y-1">
            <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider block">
              Order Instructions & Notes
            </span>
            <p className="text-xs text-slate-200">{order.notes}</p>
          </div>
        )}
      </div>

      {/* Line Items Table */}
      <OrderItemsTable items={lineItems} />
    </div>
  );
};
