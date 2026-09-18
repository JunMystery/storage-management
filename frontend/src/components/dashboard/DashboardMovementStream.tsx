import React, { useState, useMemo } from 'react';
import { ArrowUpRight, Activity, ArrowRight, Server, Package, Boxes, ChevronRight } from 'lucide-react';
import { MovementLedgerEntry } from '../../types';
import { groupLedgerTransactions } from '../../types/transactionGroup';
import { useI18n } from '../../i18n/useI18n';
import { useAppNavigation } from '../../context/NavigationContext';
import { useEntityDetail } from '../details/useEntityDetail';
import { getLeafCategory } from '../../lib/formatCategory';

interface DashboardMovementStreamProps {
  movements: MovementLedgerEntry[];
  isLoading: boolean;
}

export const DashboardMovementStream: React.FC<DashboardMovementStreamProps> = ({
  movements,
  isLoading,
}) => {
  const { t, formatDateTime } = useI18n();
  const { navigateToView } = useAppNavigation();
  const { openTransactionDetail } = useEntityDetail();
  const [filter, setFilter] = useState<'all' | 'inbound' | 'outbound' | 'relocate' | 'adjust'>('all');

  const transactionGroups = useMemo(() => {
    return groupLedgerTransactions(movements);
  }, [movements]);

  const filtered = useMemo(() => {
    if (filter === 'all') return transactionGroups;
    return transactionGroups.filter((g) => {
      const type = (g.movement_type || '').toLowerCase();
      if (filter === 'inbound') return type.includes('inbound') || type.includes('intake') || type.includes('receive') || type.includes('rma_in');
      if (filter === 'outbound') return type.includes('outbound') || type.includes('issue') || type.includes('dispatch') || type.includes('rma_out');
      if (filter === 'relocate') return type.includes('relocat') || type.includes('transfer') || type.includes('mount') || type.includes('deploy');
      if (filter === 'adjust') return type.includes('adjust') || type.includes('audit');
      return true;
    });
  }, [transactionGroups, filter]);

  const getBadge = (type: string) => {
    const s = type.toLowerCase();
    if (s.includes('inbound') || s.includes('intake') || s.includes('receive') || s.includes('rma_in')) {
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase font-mono">{t('transactions.inbound')}</span>;
    }
    if (s.includes('outbound') || s.includes('issue') || s.includes('dispatch') || s.includes('rma_out')) {
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase font-mono">{t('transactions.outbound')}</span>;
    }
    if (s.includes('relocat') || s.includes('transfer') || s.includes('mount') || s.includes('deploy')) {
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20 uppercase font-mono">{t('transactions.relocation')}</span>;
    }
    if (s.includes('adjust') || s.includes('audit')) {
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase font-mono">{t('transactions.adjustment')}</span>;
    }
    return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase font-mono">{type}</span>;
  };

  const filterTabs: { id: typeof filter; label: string }[] = [
    { id: 'all', label: t('dashboard.allMovements') },
    { id: 'inbound', label: t('dashboard.inboundMovements') },
    { id: 'outbound', label: t('dashboard.outboundMovements') },
    { id: 'relocate', label: t('dashboard.relocateMovements') },
    { id: 'adjust', label: t('dashboard.adjustMovements') },
  ];

  return (
    <div className="bg-surface rounded-2xl border border-border p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-border gap-2">
        <div className="flex items-center space-x-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <h3 className="font-bold text-foreground tracking-wide text-sm">{t('dashboard.movementLedger')}</h3>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                filter === tab.id
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'bg-surface-elevated text-slate-400 hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <button
            onClick={() => navigateToView('transactions')}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 ml-2 transition"
          >
            <span>{t('transactions.viewFullHistory')}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-3.5 space-y-2">
        {isLoading ? (
          <div className="text-center py-8 text-slate-400 text-xs">{t('common.loading')}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs">{t('transactions.noTransactions')}</div>
        ) : (
          filtered.slice(0, 5).map((group) => {
            const ticket = group.reference_ticket || group.id;
            const srcLeaf = getLeafCategory(group.source_name_path);
            const dstLeaf = getLeafCategory(group.dest_name_path);
            const firstItem = group.items[0];

            return (
              <div
                key={group.id}
                onClick={() => openTransactionDetail(group)}
                className="bg-surface-elevated/60 hover:bg-surface-elevated p-2.5 rounded-xl border border-border/70 hover:border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs transition-colors cursor-pointer group"
              >
                {/* Left: Badge + Ticket Code */}
                <div className="flex items-center gap-2 shrink-0">
                  {getBadge(group.movement_type)}
                  <span className="font-mono text-emerald-400 font-bold text-[11px] group-hover:underline">
                    {ticket}
                  </span>
                </div>

                {/* Middle: Manifest Entities & Spatial Route */}
                <div className="flex-1 flex items-center gap-2 min-w-0 overflow-hidden">
                  {group.item_count === 1 && firstItem?.asset_tag ? (
                    <div
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-surface border border-border text-foreground font-mono font-semibold text-[11px]"
                      title={t('assets.title')}
                    >
                      <Server className="w-3 h-3 text-emerald-400 shrink-0" />
                      <span className="truncate max-w-[110px]">{firstItem.asset_tag}</span>
                    </div>
                  ) : group.item_count === 1 && firstItem?.item_sku ? (
                    <div
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-surface border border-border text-purple-400 font-mono font-semibold text-[11px]"
                      title={t('inventory.title')}
                    >
                      <Package className="w-3 h-3 text-purple-400 shrink-0" />
                      <span className="truncate max-w-[110px]">{firstItem.item_sku}</span>
                    </div>
                  ) : (
                    <div
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-surface border border-border text-slate-300 font-mono font-semibold text-[11px]"
                      title={t('details.manifestItems')}
                    >
                      <Boxes className="w-3 h-3 text-amber-400 shrink-0" />
                      <span>{group.item_count} {t('transactions.entity')}</span>
                    </div>
                  )}

                  <span className="font-mono font-bold text-[11px] text-emerald-400 shrink-0">
                    +{group.total_quantity}
                  </span>

                  {group.has_multiple_destinations ? (
                    <span className="text-amber-400 truncate text-[11px] font-medium">
                      {t('transactions.multipleDestinations')}
                    </span>
                  ) : (srcLeaf || dstLeaf) ? (
                    <div className="text-[11px] text-slate-400 flex items-center gap-1 truncate">
                      <span className="truncate max-w-[120px]">{srcLeaf || t('transactions.origin')}</span>
                      <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                      <span className="text-slate-300 truncate max-w-[120px]">{dstLeaf || t('transactions.destination')}</span>
                    </div>
                  ) : (
                    <span className="text-slate-400 truncate text-[11px]">{group.notes || t('transactions.title')}</span>
                  )}
                </div>

                {/* Right: User + Timestamp + Chevron */}
                <div className="flex items-center gap-2 shrink-0 text-slate-400 text-[11px]">
                  {group.user_name && (
                    <span className="hidden md:inline-block font-medium truncate max-w-[90px]">{group.user_name}</span>
                  )}
                  <span className="font-mono text-slate-500 text-[10px]">
                    {formatDateTime(group.timestamp)}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition" />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
