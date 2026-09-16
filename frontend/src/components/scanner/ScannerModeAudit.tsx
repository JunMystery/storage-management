import React from 'react';
import { CycleCount } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { ClipboardCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import { ComboBox } from '../common/ComboBox';

interface ScannerModeAuditProps {
  audits: CycleCount[];
  selectedAuditId: string;
  onSelectAuditId: (id: string) => void;
  auditScanCount: number;
  lastScannedCode: string | null;
}

export const ScannerModeAudit: React.FC<ScannerModeAuditProps> = ({
  audits,
  selectedAuditId,
  onSelectAuditId,
  auditScanCount,
  lastScannedCode,
}) => {
  const { t } = useI18n();

  const auditOptions = audits.map((a) => ({
    value: a.id,
    label: `${a.id.slice(0, 8)}... - ${a.status.toUpperCase()} (${a.notes || 'No notes'})`,
  }));

  const activeAudit = audits.find((a) => a.id === selectedAuditId);

  return (
    <div className="bg-surface border border-border rounded-xl p-4 shadow-md space-y-3">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
            <ClipboardCheck className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-foreground">{t('scanner.auditTitle')}</h4>
            <span className="text-[11px] text-slate-400">{t('scanner.auditPrompt')}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-300 text-xs font-mono font-bold">
          <span>{t('scanner.countedItems')}:</span>
          <span>{auditScanCount}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
        <div>
          <span className="text-[11px] font-bold text-slate-400 mb-1 block">
            {t('scanner.activeSession')}
          </span>
          <ComboBox
            options={auditOptions}
            value={selectedAuditId}
            onChange={onSelectAuditId}
            placeholder={audits.length > 0 ? t('scanner.activeSession') : t('scanner.noActiveAuditWarning')}
          />
        </div>

        <div className="bg-surface-elevated p-3 rounded-xl border border-border">
          <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-semibold">
            Last Verified Scan
          </span>
          {lastScannedCode ? (
            <div className="flex items-center gap-2 mt-0.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="font-mono text-xs font-bold text-emerald-300 truncate">
                {lastScannedCode}
              </span>
            </div>
          ) : (
            <span className="text-[11px] text-slate-500 italic mt-0.5 block">
              {t('scanner.awaitingScan')}
            </span>
          )}
        </div>
      </div>

      {!activeAudit && (
        <div className="flex items-center gap-2 p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-[11px] text-amber-300">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>{t('scanner.noActiveAuditWarning')}</span>
        </div>
      )}
    </div>
  );
};
