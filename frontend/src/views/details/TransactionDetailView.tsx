import React from 'react';
import { TransactionGroup } from '../../types/transactionGroup';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { MetricStatCard } from '../../components/common/MetricStatCard';
import { DetailFieldGrid, DetailFieldItem } from '../../components/common/DetailFieldGrid';
import { TransactionBadge } from '../../components/transactions/TransactionBadge';
import { useI18n } from '../../i18n/useI18n';
import { History, ArrowRightLeft, Package, Copy } from 'lucide-react';

interface TransactionDetailViewProps {
  transaction: TransactionGroup;
  onBack: () => void;
}

export const TransactionDetailView: React.FC<TransactionDetailViewProps> = ({
  transaction,
  onBack,
}) => {
  const { t, formatDateTime } = useI18n();

  return (
    <div className="space-y-3.5 animate-view-fade">
      <ViewHeaderBreadcrumbs
        onBack={onBack}
        backLabel={t('transactions.backToLedger')}
        breadcrumbs={[
          { label: t('transactions.title'), onClick: onBack },
          { label: transaction.id, isCurrent: true },
        ]}
        badge={<TransactionBadge type={transaction.movement_type} />}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <MetricStatCard
          label={t('transactions.type')}
          value={transaction.movement_type.toUpperCase()}
          variant="sky"
          subtext={t('transactions.actionClassification')}
        />
        <MetricStatCard
          label={t('transactions.totalQty')}
          value={transaction.total_quantity}
          unit={t('transactions.units')}
          variant="emerald"
          subtext={t('transactions.balanceModification')}
        />
        <MetricStatCard
          label={t('transactions.totalItemsInTransaction')}
          value={transaction.item_count}
          unit={transaction.item_count === 1 ? t('transactions.itemCountSingular') : t('transactions.itemsCount').replace('{count}', '')}
          variant="amber"
          subtext={t('transactions.entity')}
        />
        <MetricStatCard
          label={t('transactions.loggedUser')}
          value={transaction.user_name}
          variant="slate"
          subtext={t('transactions.operatorSignature')}
        />
      </div>

      {/* Specifications & Routing Detail */}
      <div className="bg-surface border border-border rounded-xl p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center space-x-2 border-b border-border pb-2.5">
          <History className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-white">{t('transactions.auditRecord')}</h2>
        </div>

        <DetailFieldGrid columns={3}>
          <DetailFieldItem label={t('transactions.transactionId')} value={transaction.id} isMono copyable />
          <DetailFieldItem label={t('transactions.type')} value={<TransactionBadge type={transaction.movement_type} />} />
          <DetailFieldItem label={t('transactions.loggedTimestamp')} value={formatDateTime(transaction.timestamp)} />
          <DetailFieldItem label={t('transactions.totalQty')} value={`+${transaction.total_quantity}`} isMono />
          <DetailFieldItem label={t('transactions.totalItemsInTransaction')} value={String(transaction.item_count)} isMono />
          <DetailFieldItem label={t('transactions.operator')} value={transaction.user_name} isMono />
          <DetailFieldItem label={t('transactions.originLocation')} value={transaction.source_name_path || t('transactions.externalOrigin')} isMono />
          <DetailFieldItem
            label={t('transactions.destinationLocation')}
            value={transaction.has_multiple_destinations ? t('transactions.multipleDestinations') : (transaction.dest_name_path || t('transactions.consumedOrDecommissioned'))}
            isMono
          />
          <DetailFieldItem label={t('transactions.operatorSignature')} value={transaction.performed_by_user_id || 'system'} isMono />
        </DetailFieldGrid>

        {/* Spatial Movement Path */}
        <div className="p-3.5 rounded-xl bg-surface-elevated/40 border border-border flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">{t('transactions.sourceNode')}</span>
            <p className="text-xs font-mono text-slate-200">{transaction.source_name_path || t('transactions.externalOrigin')}</p>
          </div>
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <ArrowRightLeft className="w-4 h-4" />
          </div>
          <div className="space-y-0.5 text-right">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">{t('transactions.targetNode')}</span>
            <p className="text-xs font-mono text-slate-200">
              {transaction.has_multiple_destinations ? t('transactions.multipleDestinations') : (transaction.dest_name_path || t('transactions.consumedOrDecommissioned'))}
            </p>
          </div>
        </div>

        {transaction.notes && (
          <div className="p-3 rounded-xl bg-surface-elevated/40 border border-border space-y-1">
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">
              {t('transactions.auditNoteDesc')}
            </span>
            <p className="text-xs text-slate-200">{transaction.notes}</p>
          </div>
        )}
      </div>

      {/* Item-Level Movement Breakdown Table */}
      <div className="bg-surface border border-border rounded-xl p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-2.5">
          <div className="flex items-center space-x-2">
            <Package className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-semibold text-white">
              {t('transactions.itemsMovedInTransaction')} ({transaction.items.length})
            </h2>
          </div>
          <span className="font-mono text-xs font-bold text-emerald-400">{transaction.id}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="table-head-row">
              <tr>
                <th className="table-head-cell">{t('transactions.entity')}</th>
                <th className="table-head-cell">{t('transactions.quantity')}</th>
                <th className="table-head-cell">{t('transactions.originLocation')}</th>
                <th className="table-head-cell">{t('transactions.destinationLocation')}</th>
                <th className="table-head-cell text-right">{t('transactions.notes')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-foreground">
              {transaction.items.map((it) => (
                <tr key={it.id} className="hover:bg-surface-elevated/50 transition">
                  <td className="py-2.5 px-4 font-mono">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-100">
                        {it.asset_tag || it.item_sku || it.id.slice(0, 8)}
                      </span>
                      {it.asset_tag && it.item_sku && (
                        <span className="text-[10px] text-slate-500">({it.item_sku})</span>
                      )}
                      {(it.asset_tag || it.item_sku) && (
                        <button
                          type="button"
                          onClick={() => navigator.clipboard.writeText(it.asset_tag || it.item_sku || '')}
                          title={t('transactions.copyAssetTag').replace('{tag}', it.asset_tag || it.item_sku || '')}
                          className="hover:text-white p-0.5 rounded text-slate-500"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 px-4 font-mono font-semibold">
                    <span className="text-emerald-400">
                      +{Math.abs(it.quantity || 1)}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-slate-300 font-mono text-[11px] max-w-xs truncate">
                    {it.source_name_path || t('transactions.externalOrigin')}
                  </td>
                  <td className="py-2.5 px-4 text-emerald-300 font-mono text-[11px] max-w-xs truncate font-medium">
                    {it.dest_name_path || t('transactions.consumedOrDecommissioned')}
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-400 text-[11px] max-w-[180px] truncate">
                    {it.notes || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
