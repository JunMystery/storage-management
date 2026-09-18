import React from 'react';
import { Barcode } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface AuditScanInputBarProps {
  scanCode: string;
  onScanCodeChange: (val: string) => void;
  isScanning: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export const AuditScanInputBar: React.FC<AuditScanInputBarProps> = ({
  scanCode,
  onScanCodeChange,
  isScanning,
  onSubmit,
}) => {
  const { t } = useI18n();

  return (
    <div className="bg-surface border border-border rounded-xl p-4 shadow-sm">
      <form onSubmit={onSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Barcode className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={scanCode}
            onChange={(e) => onScanCodeChange(e.target.value)}
            placeholder={t('audits.scanPlaceholder')}
            disabled={isScanning}
            className="w-full bg-surface-elevated border border-border rounded-xl pl-9 pr-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-mono"
            autoFocus
          />
        </div>
        <button
          type="submit"
          disabled={isScanning || !scanCode.trim()}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold transition"
        >
          {isScanning ? t('common.loading') : t('audits.recordScan')}
        </button>
      </form>
    </div>
  );
};

interface AuditReconcileSummaryProps {
  matchedCount: number;
  discrepancyCount: number;
  misplacedCount: number;
}

export const AuditReconcileSummary: React.FC<AuditReconcileSummaryProps> = ({
  matchedCount,
  discrepancyCount,
  misplacedCount,
}) => {
  const { t } = useI18n();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      <div className="bg-surface border border-border rounded-xl p-3.5 text-center">
        <span className="block text-[11px] text-slate-400 font-medium">{t('audits.matchedCount')}</span>
        <span className="text-lg font-bold text-emerald-400 font-mono">{matchedCount}</span>
      </div>
      <div className="bg-surface border border-border rounded-xl p-3.5 text-center">
        <span className="block text-[11px] text-slate-400 font-medium">{t('audits.discrepancyCount')}</span>
        <span className={`text-lg font-bold font-mono ${discrepancyCount > 0 ? 'text-rose-400' : 'text-slate-400'}`}>
          {discrepancyCount}
        </span>
      </div>
      <div className="col-span-2 sm:col-span-1 bg-surface border border-border rounded-xl p-3.5 text-center">
        <span className="block text-[11px] text-slate-400 font-medium">{t('audits.misplaced')}</span>
        <span className={`text-lg font-bold font-mono ${misplacedCount > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
          {misplacedCount}
        </span>
      </div>
    </div>
  );
};
