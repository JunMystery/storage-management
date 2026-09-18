import React from 'react';
import { useI18n } from '../../i18n/useI18n';

interface KioskSessionItem {
  id: string;
  sku: string;
  name: string;
  location_name?: string;
  counted_qty: number;
  expected_qty: number;
}

interface KioskSessionItemsCardProps {
  items: KioskSessionItem[];
}

export const KioskSessionItemsCard: React.FC<KioskSessionItemsCardProps> = ({ items }) => {
  const { t } = useI18n();
  const countedCount = items.filter((i) => i.counted_qty > 0).length;

  return (
    <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-4 shadow-sm flex flex-col space-y-3">
      <div className="flex items-center justify-between border-b border-border pb-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {t('locations.sessionItemsProgress', { counted: countedCount, total: items.length })}
        </h3>
        <span className="text-xs font-mono font-semibold text-emerald-400">
          {items.length > 0 ? Math.round((countedCount / items.length) * 100) : 0} {t('locations.percentDone')}
        </span>
      </div>

      <div className="space-y-2 overflow-y-auto max-h-[500px]">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-3 bg-surface-elevated border border-border rounded-xl flex items-center justify-between text-xs transition-all"
          >
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center space-x-2">
                <span className="font-mono font-bold text-foreground truncate">{item.sku}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-semibold border border-border">
                  {item.location_name || 'Shelf'}
                </span>
              </div>
              <p className="text-xs text-muted-foreground truncate">{item.name}</p>
            </div>

            <div className="text-right shrink-0 pl-3">
              <div className="font-mono font-bold text-sm">
                <span className={item.counted_qty > 0 ? 'text-emerald-400' : 'text-muted-foreground'}>
                  {item.counted_qty}
                </span>
                <span className="text-muted-foreground text-xs"> / {item.expected_qty}</span>
              </div>
              <span
                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                  item.counted_qty === item.expected_qty
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : item.counted_qty > 0
                    ? 'bg-amber-500/10 text-amber-400'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {item.counted_qty === item.expected_qty
                  ? t('locations.statusMatched')
                  : item.counted_qty > 0
                  ? t('locations.statusDiscrepant')
                  : t('locations.statusPending')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
