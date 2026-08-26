import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { useEntityDetail } from './useEntityDetail';

interface OrderChipProps {
  orderNumber: string;
  orderType?: string;
  className?: string;
}

export const OrderChip: React.FC<OrderChipProps> = ({
  orderNumber,
  orderType,
  className = '',
}) => {
  const { openOrderDetail } = useEntityDetail();

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        openOrderDetail(orderNumber);
      }}
      className={'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-elevated/80 border border-border hover:border-sky-500/50 hover:bg-sky-500/10 text-sky-400 font-mono text-xs font-semibold transition-all group shadow-sm ' + className}
      title={'View Order ' + orderNumber}
    >
      <ShoppingBag className="w-3.5 h-3.5 text-sky-400 group-hover:scale-110 transition-transform" />
      <span>{orderNumber}</span>
      {orderType && (
        <span className="text-[10px] text-slate-400 font-sans font-normal border-l border-border pl-1.5 ml-0.5">
          {orderType === 'inbound_po' ? 'PO' : 'Dispatch'}
        </span>
      )}
    </button>
  );
};
