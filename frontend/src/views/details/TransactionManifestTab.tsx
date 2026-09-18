import React from 'react';
import { Route, MapPin, ArrowRight, Boxes } from 'lucide-react';
import { TransactionGroup } from '../../types/transactionGroup';
import { useI18n } from '../../i18n/useI18n';

interface TransactionManifestTabProps {
  transaction: TransactionGroup;
}

export const TransactionManifestTab: React.FC<TransactionManifestTabProps> = ({ transaction }) => {
  const { t, formatDateTime } = useI18n();

  return (
    <div className="space-y-4">
      {/* Spatial Topology Routing Card */}
      <div className="bg-surface/80 backdrop-blur-md border border-border/80 rounded-2xl p-4 sm:p-5 shadow-lg shadow-black/20 space-y-3">
        <div className="flex items-center space-x-2 border-b border-border/60 pb-2.5">
          <Route className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-semibold text-white tracking-wide uppercase">
            {t('details.spatialRoute')}
          </h3>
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
                {transaction.source_name_path || t('transactions.externalIntakeOrigin')}
              </p>
            </div>
          </div>

          {/* Vector Direction Icon */}
          <div className="md:col-span-1 flex justify-center py-1 md:py-0">
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-sm">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Destination Node */}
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

      {/* Items Manifest Table */}
      <div className="bg-surface border border-border rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-2.5">
          <div className="flex items-center space-x-2">
            <Boxes className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-foreground">{t('details.manifestItems')}</h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {transaction.items.length} {t('transactions.entitiesTracked')}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/80 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-3">{t('transactions.type')}</th>
                <th className="py-2.5 px-3">{t('transactions.entity')}</th>
                <th className="py-2.5 px-3 text-right">{t('transactions.totalQty')}</th>
                <th className="py-2.5 px-3">{t('transactions.timestamp')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {transaction.items.map((item, idx) => (
                <tr key={idx} className="hover:bg-surface-elevated/40 transition-colors">
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-surface-elevated text-slate-300 border border-border">
                      {item.asset_id ? t('details.assetEntity') : t('details.consumableEntity')}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono font-semibold text-foreground">
                    {item.asset_tag || item.item_sku || item.id}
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
    </div>
  );
};
