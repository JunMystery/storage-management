import React from 'react';
import { Order } from '../../types';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { MetricStatCard } from '../../components/common/MetricStatCard';
import { DetailFieldGrid, DetailFieldItem } from '../../components/common/DetailFieldGrid';
import { StatusBadge } from '../../components/common/StatusBadge';
import { OrderItemsTable } from './OrderItemsTable';
import { ShoppingBag, CheckCircle, PackageCheck } from 'lucide-react';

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
        backLabel="Back to Orders"
        breadcrumbs={[
          { label: 'Procurement & Orders', onClick: onBack },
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
                <span>Approve Order</span>
              </button>
            )}
            {!isCompleted && (
              <button
                onClick={() => onReceive(order)}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-900/30 transition-all"
              >
                <PackageCheck className="w-4 h-4" />
                <span>Receive Items</span>
              </button>
            )}
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <MetricStatCard
          label="Order Status"
          value={order.status.replace(/_/g, ' ')}
          variant={isCompleted ? 'emerald' : isPending ? 'amber' : 'sky'}
          subtext="Current workflow lifecycle state"
        />
        <MetricStatCard
          label="Line Items"
          value={lineItems.length}
          unit="SKUs"
          variant="slate"
          subtext={`${totalFulfilled} of ${totalRequested} pcs received`}
        />
        <MetricStatCard
          label="Total Valuation"
          value={`$${totalValuation.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          variant="emerald"
          subtext="Cumulative line item valuation"
        />
        <MetricStatCard
          label="Order Type"
          value={order.order_type === 'inbound_po' ? 'Inbound PO' : 'Outbound'}
          variant="sky"
          subtext="Logistics routing direction"
        />
      </div>

      {/* Specifications & Metadata */}
      <div className="bg-surface border border-border rounded-xl p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center space-x-2 border-b border-border pb-2.5">
          <ShoppingBag className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-white">Order Overview & Governance</h2>
        </div>

        <DetailFieldGrid columns={3}>
          <DetailFieldItem label="Order Number" value={order.order_number} isMono copyable />
          <DetailFieldItem label="Order Type" value={<StatusBadge status={order.order_type} size="sm" />} />
          <DetailFieldItem label="Ticket Reference" value={order.reference_ticket} isMono copyable />
          <DetailFieldItem label="Target Location ID" value={order.target_location_id || '-'} isMono />
          <DetailFieldItem label="Assigned User ID" value={order.assigned_user_id || 'Unassigned'} isMono />
          <DetailFieldItem label="Approved By User ID" value={order.approved_by_user_id || 'Pending Approval'} isMono />
          <DetailFieldItem label="Created Date" value={new Date(order.created_at).toLocaleDateString()} />
          <DetailFieldItem label="Last Updated" value={new Date(order.updated_at).toLocaleDateString()} />
          <DetailFieldItem label="Linked Invoice ID" value={order.invoice_id || 'None'} isMono />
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
