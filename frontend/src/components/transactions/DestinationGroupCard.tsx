import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ArrowUpRight } from 'lucide-react';
import { MovementLedgerEntry } from '../../types';
import { useI18n } from '../../i18n/useI18n';

export interface DestinationGroup {
  destKey: string;
  destName: string;
  destPath: string;
  items: MovementLedgerEntry[];
  totalQty: number;
}

export interface DestinationGroupCardProps {
  group: DestinationGroup;
  index: number;
}

export const DestinationGroupCard: React.FC<DestinationGroupCardProps> = ({ group, index }) => {
  const { t, formatDateTime } = useI18n();
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="border border-border/80 bg-surface/70 backdrop-blur-md rounded-2xl overflow-hidden shadow-sm hover:border-emerald-500/40 transition-all">
      {/* Card Header Accordion Toggle */}
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="w-full bg-surface-elevated/70 px-4 py-3 border-b border-border/70 flex items-center justify-between text-left hover:bg-surface-elevated transition-colors cursor-pointer"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1 mr-3">
          <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-mono font-bold shrink-0">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-foreground flex items-center gap-1.5 truncate">
              <span className="text-emerald-400 font-mono text-[11px] font-bold shrink-0">
                [{t('details.destNode').toUpperCase()}]
              </span>
              <span className="truncate">{group.destName}</span>
            </div>
            <div className="text-[11px] text-muted-foreground font-mono truncate mt-0.5">
              {group.destPath}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="px-2.5 py-1 rounded-full bg-surface border border-border text-xs font-mono font-bold text-amber-400 shrink-0">
            {group.items.length} {t('details.itemCount')} ({group.totalQty > 0 ? `+${group.totalQty}` : group.totalQty})
          </span>
          <span className="p-1 rounded-lg hover:bg-surface text-slate-400">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </div>
      </button>

      {/* Accordion Body: Detailed Sub-table */}
      {isExpanded && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 bg-surface/50 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-4 whitespace-nowrap">{t('transactions.type')}</th>
                <th className="py-2.5 px-4 whitespace-nowrap">{t('transactions.entity')}</th>
                <th className="py-2.5 px-4 whitespace-nowrap">{t('details.originSource')}</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">{t('transactions.totalQty')}</th>
                <th className="py-2.5 px-4 whitespace-nowrap">{t('transactions.timestamp')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {group.items.map((item, idx) => (
                <tr key={idx} className="hover:bg-surface-elevated/40 transition-colors">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border whitespace-nowrap inline-block ${
                        item.asset_id
                          ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      }`}
                    >
                      {item.asset_id ? t('details.assetEntity') : t('details.consumableEntity')}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="font-mono font-bold text-foreground">
                      {item.asset_tag || item.item_sku || item.id}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-rose-300">
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-rose-400" />
                      <span className="truncate">
                        {item.source_name_path || t('transactions.externalIntakeOrigin')}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400 whitespace-nowrap">
                    {item.quantity > 0 ? `+${item.quantity}` : item.quantity}
                  </td>
                  <td className="py-3 px-4 text-slate-400 font-mono text-[11px] whitespace-nowrap">
                    {formatDateTime(item.timestamp)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
