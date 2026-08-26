import React from 'react';
import { MovementLedgerEntry } from '../../types';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { MetricStatCard } from '../../components/common/MetricStatCard';
import { DetailFieldGrid, DetailFieldItem } from '../../components/common/DetailFieldGrid';
import { TransactionBadge } from '../../components/transactions/TransactionBadge';
import { useI18n } from '../../i18n/useI18n';
import { History, ArrowRightLeft } from 'lucide-react';

interface TransactionDetailViewProps {
  transaction: MovementLedgerEntry;
  onBack: () => void;
}

export const TransactionDetailView: React.FC<TransactionDetailViewProps> = ({
  transaction,
  onBack,
}) => {
  const { formatDateTime } = useI18n();

  return (
    <div className="space-y-3.5 animate-view-fade">
      <ViewHeaderBreadcrumbs
        onBack={onBack}
        backLabel="Back to Ledger"
        breadcrumbs={[
          { label: 'Movement Ledger', onClick: onBack },
          { label: `TX-${transaction.id.slice(0, 8)}`, isCurrent: true },
        ]}
        badge={<TransactionBadge type={transaction.movement_type} />}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <MetricStatCard
          label="Movement Type"
          value={transaction.movement_type.toUpperCase()}
          variant="sky"
          subtext="Operational action classification"
        />
        <MetricStatCard
          label="Quantity"
          value={transaction.quantity || 1}
          unit="Units"
          variant="emerald"
          subtext="Inventory balance modification"
        />
        <MetricStatCard
          label="Logged User"
          value={transaction.user_name || (transaction.performed_by_user_id ? transaction.performed_by_user_id.slice(0, 8) : 'System Engine')}
          variant="slate"
          subtext="Operator security signature"
        />
        <MetricStatCard
          label="Timestamp"
          value={new Date(transaction.timestamp).toLocaleTimeString()}
          variant="slate"
          subtext={new Date(transaction.timestamp).toLocaleDateString()}
        />
      </div>

      {/* Specifications & Routing Detail */}
      <div className="bg-surface border border-border rounded-xl p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center space-x-2 border-b border-border pb-2.5">
          <History className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-white">Transaction Audit Record</h2>
        </div>

        <DetailFieldGrid columns={3}>
          <DetailFieldItem label="Transaction ID" value={transaction.id} isMono copyable />
          <DetailFieldItem label="Movement Type" value={<TransactionBadge type={transaction.movement_type} />} />
          <DetailFieldItem label="Logged Timestamp" value={formatDateTime(transaction.timestamp)} />
          <DetailFieldItem label="Asset Target" value={transaction.asset_tag || transaction.asset_id || 'N/A (Bulk Item)'} isMono copyable={!!transaction.asset_id} />
          <DetailFieldItem label="Item SKU" value={transaction.item_sku || transaction.item_id || 'N/A (Hardware Asset)'} isMono copyable={!!transaction.item_id} />
          <DetailFieldItem label="Quantity Changed" value={transaction.quantity} isMono />
          <DetailFieldItem label="Origin Location" value={transaction.source_name_path || transaction.source_location_id || '(Intake / Supplier)'} isMono />
          <DetailFieldItem label="Destination Location" value={transaction.dest_name_path || transaction.dest_location_id || '(Dispatched / Consumed)'} isMono />
          <DetailFieldItem label="Operator" value={transaction.user_name || transaction.performed_by_user_id || 'System Daemon'} isMono />
        </DetailFieldGrid>

        {/* Spatial Movement Path */}
        <div className="p-3.5 rounded-xl bg-surface-elevated/40 border border-border flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Source Node</span>
            <p className="text-xs font-mono text-slate-200">{transaction.source_name_path || transaction.source_location_id || 'External Origin / Intake'}</p>
          </div>
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <ArrowRightLeft className="w-4 h-4" />
          </div>
          <div className="space-y-0.5 text-right">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Target Node</span>
            <p className="text-xs font-mono text-slate-200">{transaction.dest_name_path || transaction.dest_location_id || 'External Destination / Scrap'}</p>
          </div>
        </div>

        {transaction.notes && (
          <div className="p-3 rounded-xl bg-surface-elevated/40 border border-border space-y-1">
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">
              Audit Note / Ledger Description
            </span>
            <p className="text-xs text-slate-200">{transaction.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
};
