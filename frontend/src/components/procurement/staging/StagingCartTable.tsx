import React from 'react';
import { Package, Trash2, Edit3, MapPin, Tag, Inbox } from 'lucide-react';
import { StagedCartItem } from './StagingItemDetailModal';
import { useI18n } from '../../../i18n/useI18n';

interface StagingCartTableProps {
  lines: StagedCartItem[];
  onEditLine: (line: StagedCartItem) => void;
  onRemoveLine: (lineId: string) => void;
}

export const StagingCartTable: React.FC<StagingCartTableProps> = ({
  lines,
  onEditLine,
  onRemoveLine,
}) => {
  const { t, formatCurrency } = useI18n();

  if (lines.length === 0) {
    return (
      <div className="p-12 text-center bg-surface border border-border/80 border-dashed rounded-2xl">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-3">
          <Inbox className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-bold text-foreground">{t('procurement.emptyStagedCartTitle')}</h3>
        <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
          {t('procurement.emptyStagedCartDesc')}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-border/70 bg-surface-elevated/40 text-slate-400 uppercase text-[10px] font-bold tracking-wider">
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">{t('procurement.itemSku')}</th>
              <th className="px-4 py-3">{t('procurement.targetLocation')}</th>
              <th className="px-4 py-3 text-right">{t('procurement.receivingQty')}</th>
              <th className="px-4 py-3 text-right">{t('procurement.unitPrice')}</th>
              <th className="px-4 py-3 text-right">{t('procurement.subtotal')}</th>
              <th className="px-4 py-3 text-center">{t('procurement.serialsLabel')}</th>
              <th className="px-4 py-3 text-right">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {lines.map((line, idx) => {
              const subtotal = line.quantity * (line.unitPrice || 0);
              return (
                <tr
                  key={line.id}
                  className="hover:bg-surface-elevated/50 transition-colors group animate-in fade-in slide-in-from-bottom-1 duration-150"
                >
                  <td className="px-4 py-3 font-mono text-slate-500 text-[11px]">{idx + 1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                        <Package className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-foreground truncate">{line.name}</div>
                        <div className="text-[11px] font-mono text-emerald-400/90">{line.sku}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 text-slate-300 font-mono text-[11px]">
                      <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <span className="truncate">{line.locationName || line.targetLocationId}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="font-mono font-bold text-foreground text-xs px-2 py-0.5 rounded-md bg-surface-elevated border border-border">
                      {line.quantity}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-slate-300">
                    {formatCurrency(line.unitPrice)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-emerald-400">
                    {formatCurrency(subtotal)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {line.serials && line.serials.length > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-sky-500/10 text-sky-400 border border-sky-500/20">
                        <Tag className="w-2.5 h-2.5" />
                        {line.serials.length}
                      </span>
                    ) : (
                      <span className="text-slate-500 text-[10px]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onEditLine(line)}
                        title={t('procurement.editItem')}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-surface-elevated transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onRemoveLine(line.id)}
                        title={t('procurement.removeItem')}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-surface-elevated transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
