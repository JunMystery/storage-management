import React, { useState, useMemo } from 'react';
import { Route, MapPin, ArrowRight, Boxes, Layers, Table, ArrowUpRight } from 'lucide-react';
import { TransactionGroup } from '../../types/transactionGroup';
import { useI18n } from '../../i18n/useI18n';
import { MultiDestRibbon } from '../../components/transactions/MultiDestRibbon';
import {
  DestinationGroupCard,
  DestinationGroup,
} from '../../components/transactions/DestinationGroupCard';

interface TransactionManifestTabProps {
  transaction: TransactionGroup;
}

export const TransactionManifestTab: React.FC<TransactionManifestTabProps> = ({ transaction }) => {
  const { t, formatDateTime } = useI18n();
  const [viewMode, setViewMode] = useState<'grouped' | 'flat'>('grouped');

  // Group items by destination location
  const destinationGroups = useMemo<DestinationGroup[]>(() => {
    const groupMap = new Map<string, DestinationGroup>();

    for (const item of transaction.items) {
      const destPath =
        item.dest_name_path || transaction.dest_name_path || t('transactions.decommissionDepot');
      const segments = destPath.split(' / ');
      const destName = segments[segments.length - 1] || destPath;

      if (!groupMap.has(destPath)) {
        groupMap.set(destPath, {
          destKey: destPath,
          destName,
          destPath,
          items: [item],
          totalQty: Math.abs(item.quantity || 1),
        });
      } else {
        const grp = groupMap.get(destPath)!;
        grp.items.push(item);
        grp.totalQty += Math.abs(item.quantity || 1);
      }
    }

    return Array.from(groupMap.values());
  }, [transaction.items, transaction.dest_name_path, t]);

  const isMultiDest = destinationGroups.length > 1 || transaction.has_multiple_destinations;

  return (
    <div className="space-y-4">
      {/* Top Routing Section: Adaptive Banner */}
      {isMultiDest ? (
        <MultiDestRibbon
          destSummaries={destinationGroups.map((g) => ({
            destPath: g.destPath,
            destName: g.destName,
            itemCount: g.items.length,
            totalQty: g.totalQty,
          }))}
        />
      ) : (
        <div className="bg-surface/80 backdrop-blur-md border border-border/80 rounded-2xl p-4 sm:p-5 shadow-lg shadow-black/20 space-y-3">
          <div className="flex items-center space-x-2 border-b border-border/60 pb-2.5">
            <Route className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-semibold text-white tracking-wide uppercase">
              {t('details.spatialRoute')}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
            <div className="md:col-span-5 p-3.5 rounded-xl bg-surface-elevated/60 border border-border/80 flex items-start space-x-3">
              <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">
                  {t('transactions.sourceNode')}
                </span>
                <p className="text-xs font-mono font-medium text-slate-200 truncate mt-0.5">
                  {transaction.source_name_path || t('transactions.externalIntakeOrigin')}
                </p>
              </div>
            </div>

            <div className="md:col-span-1 flex justify-center py-1 md:py-0">
              <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-sm">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>

            <div className="md:col-span-5 p-3.5 rounded-xl bg-surface-elevated/60 border border-border/80 flex items-start space-x-3">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">
                  {t('transactions.destinationNode')}
                </span>
                <p className="text-xs font-mono font-medium text-emerald-300 truncate mt-0.5">
                  {transaction.dest_name_path || t('transactions.decommissionDepot')}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toolbar: Title, Count & View Mode Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-surface/60 backdrop-blur-md p-3 border border-border/80 rounded-2xl">
        <div className="flex items-center space-x-2">
          <Boxes className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-semibold text-foreground">{t('details.manifestItems')}</h3>
          <span className="text-xs font-mono text-slate-400">
            • {transaction.items.length} {t('transactions.entitiesTracked')}
          </span>
        </div>

        <div className="flex items-center bg-surface-elevated p-1 rounded-xl border border-border/80 text-xs">
          <button
            type="button"
            onClick={() => setViewMode('grouped')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-medium transition-all cursor-pointer ${
              viewMode === 'grouped'
                ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{t('details.viewByDestination')}</span>
            <span className="font-mono text-[11px] opacity-80">({destinationGroups.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('flat')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-medium transition-all cursor-pointer ${
              viewMode === 'flat'
                ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>{t('details.viewFlatTable')}</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'grouped' ? (
        <div className="space-y-4">
          {destinationGroups.map((group, idx) => (
            <DestinationGroupCard key={group.destKey} group={group} index={idx} />
          ))}
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border/80 bg-surface-elevated/40 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-3">{t('transactions.type')}</th>
                  <th className="py-2.5 px-3">{t('transactions.entity')}</th>
                  <th className="py-2.5 px-3">{t('details.originSource')}</th>
                  <th className="py-2.5 px-3">{t('details.destNode')}</th>
                  <th className="py-2.5 px-3 text-right">{t('transactions.totalQty')}</th>
                  <th className="py-2.5 px-3">{t('transactions.timestamp')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {transaction.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-surface-elevated/40 transition-colors">
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                          item.asset_id
                            ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        }`}
                      >
                        {item.asset_id ? t('details.assetEntity') : t('details.consumableEntity')}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-foreground">
                      {item.asset_tag || item.item_sku || item.id}
                    </td>
                    <td className="py-3 px-3 text-rose-300 font-mono text-[11px] truncate max-w-xs">
                      <div className="flex items-center gap-1">
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-rose-400" />
                        <span className="truncate">
                          {item.source_name_path || t('transactions.externalIntakeOrigin')}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-emerald-300 font-mono text-[11px] truncate max-w-xs font-medium">
                      <span className="truncate">
                        {item.dest_name_path ||
                          transaction.dest_name_path ||
                          t('transactions.decommissionDepot')}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400">
                      {item.quantity > 0 ? `+${item.quantity}` : item.quantity}
                    </td>
                    <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                      {formatDateTime(item.timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
