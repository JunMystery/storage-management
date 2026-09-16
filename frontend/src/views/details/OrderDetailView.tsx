import React from 'react';
import { Order } from '../../types';
import { PurchaseOrderDetailView } from './order/PurchaseOrderDetailView';
import { DispatchOrderDetailView } from './order/DispatchOrderDetailView';

interface OrderDetailViewProps {
  order: Order;
  onBack: () => void;
  onApprove: (id: string) => void;
  onReceive: (order: Order) => void;
  onDispatch?: (order: Order) => void;
  onUpdateOrder?: (order: Order) => void;
  onDiscard?: (id: string) => void;
  onSubmitApproval?: (id: string) => void;
}

export const OrderDetailView: React.FC<OrderDetailViewProps> = ({
  order,
  onBack,
  onApprove,
  onReceive,
  onDispatch,
  onUpdateOrder,
  onDiscard,
  onSubmitApproval,
}) => {
  if (order.order_type === 'outbound_dispatch') {
    return (
      <DispatchOrderDetailView
        order={order}
        onBack={onBack}
        onApprove={onApprove}
        onDispatch={onDispatch}
      />
    );
  }

  return (
    <PurchaseOrderDetailView
      order={order}
      onBack={onBack}
      onApprove={onApprove}
      onReceive={onReceive}
      onUpdateOrder={onUpdateOrder}
      onDiscard={onDiscard}
      onSubmitApproval={onSubmitApproval}
    />
  );
};
