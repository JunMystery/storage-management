import React from 'react';
import { TransactionGroup } from '../../types/transactionGroup';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { MetricStatCard } from '../../components/common/MetricStatCard';
import { DetailFieldGrid, DetailFieldItem } from '../../components/common/DetailFieldGrid';
import { TransactionBadge } from '../../components/transactions/TransactionBadge';
import { useI18n } from '../../i18n/useI18n';
import {
  History,
  ArrowRightLeft,
  Package,
  Copy,
  Hash,
  Clock,
  Activity,
  Boxes,
  User,
  MapPin,
  UserCheck,
  ArrowRight,
  Route,
} from 'lucide-react';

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
    <div className="space-y-4 animate-view-fade">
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
          icon={<ArrowRightLeft className="w-4 h-4 text-sky-400" />}
        />
        <MetricStatCard
          label={t('transactions.totalQty')}
          value={transaction.total_quantity}
          unit={t('transactions.units')}
          variant="emerald"
          subtext={t('transactions.balanceModification')}
          icon={<Activity className="w-4 h-4 text-emerald-400" />}
        />
        <MetricStatCard
          label={t('transactions.totalItemsInTransaction')}
          value={transaction.item_count}
          unit={transaction.item_count === 1 ? t('transactions.itemCountSingular') : t('transactions.itemsCount').replace('{count}', '')}
          variant="amber"
          subtext={t('transactions.entity')}
          icon={<Boxes className="w-4 h-4 text-amber-400" />}
        />
        <MetricStatCard
          label={t('transactions.loggedUser')}
          value={transaction.user_name}
          variant="slate"
          subtext={t('transactions.operatorSignature')}
          icon={<User className="w-4 h-4 text-slate-400" />}
        />
      </div>

      {/* Spatial Topology Routing Card */}
      <div className="bg-surface/80 backdrop-blur-md border border-border/80 rounded-2xl p-4 sm:p-5 shadow-lg shadow-black/20 space-y-3">
        <div className="flex items-center space-x-2 border-b border-border/60 pb-2.5">
          <Route className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-semibold text-white tracking-wide uppercase">{t('details.spatialRoute')}</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
          {/* Source Node */}
          <div className="md:col-span-5 p-3.5 rounded-xl bg-surface-elevated/60 border border-border/80 flex items-start space-x-3">
            <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">
                {t('transactions.sourceNode')}
              </span>
              <p className="text-xs font-mono font-medium text-slate-200 truncate mt-0.5">
                {transaction.source_name_path || t('transactions.externalOrigin')}
              </p>
            </div>
          </div>

          {/* Flow Connector */}
          <div className="md:col-span-1 flex items-center justify-center">
            <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/10 animate-pulse">
              <ArrowRight className="w-4 h-4 hidden md:block" />
              <ArrowRightLeft className="w-4 h-4 md:hidden" />
            </div>
          </div>

          {/* Destination Node */}
          <div className="md:col-span-5 p-3.5 rounded-xl bg-surface-elevated/60 border border-border/80 flex items-start space-x-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">
                {t('transactions.targetNode')}
              </span>
              <p className="text-xs font-mono font-medium text-emerald-300 truncate mt-0.5">
                {transaction.has_multiple_destinations
                  ? t('transactions.multipleDestinations')
                  : transaction.dest_name_path || t('transactions.consumedOrDecommissioned')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications & Routing Detail */}
      <div className="bg-surface/90 backdrop-blur-sm border border-border rounded-2xl p-4 sm:p-5 shadow-md space-y-3.5">
        <div className="flex items-center space-x-2 border-b border-border/80 pb-2.5">
          <History className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-white tracking-wide">{t('transactions.auditRecord')}</h2>
        </div>

        <DetailFieldGrid columns={3}>
          <DetailFieldItem label={t('transactions.transactionId')} value={transaction.id} isMono copyable icon={<Hash className="w-3.5 h-3.5 text-sky-400" />} />
          <DetailFieldItem label={t('transactions.type')} value={<TransactionBadge type={transaction.movement_type} />} icon={<ArrowRightLeft className="w-3.5 h-3.5 text-indigo-400" />} />
          <DetailFieldItem label={t('transactions.loggedTimestamp')} value={formatDateTime(transaction.timestamp)} icon={<Clock className="w-3.5 h-3.5 text-slate-400" />} />
          <DetailFieldItem label={t('transactions.totalQty')} value={`+${transaction.total_quantity}`} isMono icon={<Activity className="w-3.5 h-3.5 text-emerald-400" />} />
          <DetailFieldItem label={t('transactions.totalItemsInTransaction')} value={String(transaction.item_count)} isMono icon={<Boxes className="w-3.5 h-3.5 text-amber-400" />} />
          <DetailFieldItem label={t('transactions.operator')} value={transaction.user_name} isMono icon={<User className="w-3.5 h-3.5 text-cyan-400" />} />
          <DetailFieldItem label={t('transactions.originLocation')} value={transaction.source_name_path || t('transactions.externalOrigin')} isMono icon={<MapPin className="w-3.5 h-3.5 text-rose-400" />} />
          <DetailFieldItem
            label={t('transactions.destinationLocation')}
            value={transaction.has_multiple_destinations ? t('transactions.multipleDestinations') : transaction.dest_name_path || t('transactions.consumedOrDecommissioned')}
            isMono
            icon={<MapPin className="w-3.5 h-3.5 text-emerald-400" />}
          />
          <DetailFieldItem label={t('transactions.operatorSignature')} value={transaction.performed_by_user_id || 'system'} isMono icon={<UserCheck className="w-3.5 h-3.5 text-slate-400" />} />
        </DetailFieldGrid>

        {transaction.notes && (
          <div className="p-3.5 rounded-xl bg-surface-elevated/50 border border-border/80 space-y-1">
            <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block">
              {t('transactions.auditNoteDesc')}
            </span>
            <p className="text-xs text-slate-200 leading-relaxed">{transaction.notes}</p>
          </div>
        )}
      </div>

      {/* Item-Level Movement Breakdown Table */}
      <div className="bg-surface/90 backdrop-blur-sm border border-border rounded-2xl p-4 sm:p-5 shadow-md space-y-3.5">
        <div className="flex items-center justify-between border-b border-border/80 pb-2.5">
          <div className="flex items-center space-x-2">
            <Package className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-semibold text-white tracking-wide">
              {t('transactions.itemsMovedInTransaction')} ({transaction.items.length})
            </h2>
          </div>
          <span className="font-mono text-xs font-bold text-emerald-400 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20">
            {transaction.id}
          </span>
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
                <tr key={it.id} className="hover:bg-surface-elevated/50 transition duration-150">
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
                          className="hover:text-white p-0.5 rounded text-slate-500 hover:bg-surface-elevated transition"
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
