import React from 'react';
import {
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  DollarSign,
  PackageCheck,
  FileText,
} from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';

interface POInvoiceMatchSummaryProps {
  poValuation: number;
  receivedValuation: number;
  totalInvoiced: number;
  currency: string;
}

export const getFileBadge = (fileType?: string) => {
  if (!fileType) return null;
  const ext = fileType.toLowerCase().replace('.', '');
  let color = 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  if (ext === 'pdf') color = 'bg-rose-500/10 text-rose-400 border-rose-500/20';
  else if (ext === 'xml') color = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
  else if (['png', 'jpg', 'jpeg', 'webp'].includes(ext))
    color = 'bg-sky-500/10 text-sky-400 border-sky-500/20';

  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold border ${color}`}>
      {ext}
    </span>
  );
};

export const POInvoiceMatchSummary: React.FC<POInvoiceMatchSummaryProps> = ({
  poValuation,
  receivedValuation,
  totalInvoiced,
  currency,
}) => {
  const { t, formatCurrency } = useI18n();

  const variance = totalInvoiced - poValuation;
  const isFullyMatched = Math.abs(variance) < 0.01 && poValuation > 0;
  const isOverInvoiced = variance > 0.01;
  const isPartiallyInvoiced = totalInvoiced < poValuation && totalInvoiced > 0;

  return (
    <div className="bg-surface border border-border rounded-2xl p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
          <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
            {t('procurement.threeWayMatching')}
          </h4>
        </div>
        <div>
          {isFullyMatched ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t('procurement.matchedFull')}</span>
            </span>
          ) : isOverInvoiced ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>
                {t('procurement.matchedOver')} (+{formatCurrency(variance, currency)})
              </span>
            </span>
          ) : isPartiallyInvoiced ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>
                {t('procurement.matchedPartial')} ({Math.round((totalInvoiced / (poValuation || 1)) * 100)}%)
              </span>
            </span>
          ) : (
            <span className="text-xs text-slate-400 font-mono">
              0 / {formatCurrency(poValuation, currency)}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
        <div className="p-3 bg-surface-elevated/40 border border-border/80 rounded-xl space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
            <DollarSign className="w-3 h-3 text-sky-400" />
            <span>1. {t('procurement.poValuation')}</span>
          </span>
          <p className="text-sm font-bold font-mono text-foreground">{formatCurrency(poValuation, currency)}</p>
        </div>

        <div className="p-3 bg-surface-elevated/40 border border-border/80 rounded-xl space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
            <PackageCheck className="w-3 h-3 text-emerald-400" />
            <span>2. {t('procurement.receivedValue')}</span>
          </span>
          <p className="text-sm font-bold font-mono text-emerald-400">{formatCurrency(receivedValuation, currency)}</p>
        </div>

        <div className="p-3 bg-surface-elevated/40 border border-border/80 rounded-xl space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
            <FileText className="w-3 h-3 text-amber-400" />
            <span>3. {t('procurement.totalInvoiced')}</span>
          </span>
          <p className={`text-sm font-bold font-mono ${isOverInvoiced ? 'text-rose-400' : 'text-foreground'}`}>
            {formatCurrency(totalInvoiced, currency)}
          </p>
        </div>
      </div>
    </div>
  );
};
