import React from 'react';
import { History } from 'lucide-react';
import { useEntityDetail } from './useEntityDetail';

interface TransactionChipProps {
  txId: string;
  movementType?: string;
  className?: string;
}

export const TransactionChip: React.FC<TransactionChipProps> = ({
  txId,
  movementType,
  className = '',
}) => {
  const { openTransactionDetail } = useEntityDetail();
  const shortId = txId.length > 8 ? txId.substring(0, 8) : txId;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        openTransactionDetail(txId);
      }}
      className={'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-elevated/80 border border-border hover:border-amber-500/50 hover:bg-amber-500/10 text-amber-400 font-mono text-xs font-semibold transition-all group shadow-sm ' + className}
      title={'View Transaction ' + txId}
    >
      <History className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-45 transition-transform" />
      <span>TX-{shortId}</span>
      {movementType && (
        <span className="text-[10px] text-slate-400 font-sans font-normal border-l border-border pl-1.5 ml-0.5 capitalize">
          {movementType.replace(/_/g, ' ')}
        </span>
      )}
    </button>
  );
};
