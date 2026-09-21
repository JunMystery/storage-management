import React from 'react';
import { Route, MapPin } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

export interface DestSummary {
  destPath: string;
  destName: string;
  itemCount: number;
  totalQty: number;
}

export interface MultiDestRibbonProps {
  destSummaries: DestSummary[];
}

export const MultiDestRibbon: React.FC<MultiDestRibbonProps> = ({ destSummaries }) => {
  const { t } = useI18n();

  return (
    <div className="p-3.5 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl space-y-2.5 shadow-sm">
      <div className="flex items-center justify-between text-xs font-semibold text-emerald-400">
        <span className="flex items-center gap-2 tracking-wide uppercase">
          <Route className="w-4 h-4 text-emerald-400 shrink-0" />
          {t('details.multiDestRibbonTitle')}
        </span>
        <span className="text-[11px] font-mono text-slate-400">
          {destSummaries.length} {t('details.destNode')}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
        {destSummaries.map((dest, idx) => (
          <div
            key={idx}
            className="p-2.5 rounded-xl bg-surface/80 border border-border/80 flex items-center justify-between hover:border-emerald-500/40 transition-colors"
          >
            <div className="min-w-0 flex items-center gap-2 mr-2">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                <MapPin className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-foreground truncate text-xs">
                  {dest.destName}
                </div>
                <div className="text-[10px] text-muted-foreground font-mono truncate">
                  {dest.destPath}
                </div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[11px] font-bold shrink-0">
              +{dest.totalQty}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
