import React from 'react';
import { CheckCircle2, AlertOctagon, Volume2, VolumeX, Smartphone, Trash2, Download } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

export interface ScanEvent {
  id: string;
  time: string;
  code: string;
  type: string;
  details: string;
  success: boolean;
  entityType?: 'asset' | 'location';
  entityId?: string;
}

interface ScannerHistoryTelemetryProps {
  scanHistory: ScanEvent[];
  isSoundEnabled: boolean;
  isHapticEnabled: boolean;
  onToggleSound: () => void;
  onToggleHaptic: () => void;
  onClearHistory: () => void;
  onExportHistory: () => void;
  onSelectEvent?: (event: ScanEvent) => void;
}

export const ScannerHistoryTelemetry: React.FC<ScannerHistoryTelemetryProps> = ({
  scanHistory,
  isSoundEnabled,
  isHapticEnabled,
  onToggleSound,
  onToggleHaptic,
  onClearHistory,
  onExportHistory,
  onSelectEvent,
}) => {
  const { t } = useI18n();

  const total = scanHistory.length;
  const successCount = scanHistory.filter((s) => s.success).length;
  const errorCount = total - successCount;
  const successRate = total > 0 ? Math.round((successCount / total) * 100) : 100;

  return (
    <div className="bg-surface rounded-2xl border border-border shadow-lg p-4 flex flex-col justify-between h-full">
      <div>
        {/* Header & Controls */}
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-foreground text-xs uppercase tracking-wider">{t('scanner.history')}</h3>
            <span className="text-[10px] text-emerald-400 font-mono font-bold">
              {t('scanner.scannedCount', { count: total })}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={onToggleSound}
              title={t('scanner.soundToggle')}
              className={`p-1.5 rounded-lg border transition text-xs ${
                isSoundEnabled
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-surface-elevated text-slate-500 border-border'
              }`}
            >
              {isSoundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={onToggleHaptic}
              title={t('scanner.hapticToggle')}
              className={`p-1.5 rounded-lg border transition text-xs ${
                isHapticEnabled
                  ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
                  : 'bg-surface-elevated text-slate-500 border-border'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
            {total > 0 && (
              <>
                <button
                  onClick={onExportHistory}
                  title={t('scanner.exportHistory')}
                  className="p-1.5 rounded-lg border bg-surface-elevated hover:bg-slate-700 text-slate-300 border-border transition"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={onClearHistory}
                  title={t('scanner.clearHistory')}
                  className="p-1.5 rounded-lg border bg-surface-elevated hover:bg-rose-900/30 text-rose-400 border-border transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Telemetry Bar */}
        <div className="grid grid-cols-3 gap-2 py-3 border-b border-border text-center">
          <div className="bg-surface-elevated/50 p-2 rounded-xl border border-border">
            <span className="text-[10px] text-slate-400 block uppercase font-medium">{t('scanner.totalScans')}</span>
            <span className="font-mono text-sm font-bold text-foreground">{total}</span>
          </div>
          <div className="bg-emerald-500/5 p-2 rounded-xl border border-emerald-500/20">
            <span className="text-[10px] text-emerald-400 block uppercase font-medium">{t('scanner.successRate')}</span>
            <span className="font-mono text-sm font-bold text-emerald-300">{successRate}%</span>
          </div>
          <div className="bg-rose-500/5 p-2 rounded-xl border border-rose-500/20">
            <span className="text-[10px] text-rose-400 block uppercase font-medium">{t('scanner.failedScans')}</span>
            <span className="font-mono text-sm font-bold text-rose-300">{errorCount}</span>
          </div>
        </div>

        {/* Interactive Event List */}
        <div className="mt-3 space-y-2 max-h-[300px] overflow-y-auto pr-1">
          {total === 0 ? (
            <div className="text-center py-10 text-slate-400 text-xs">{t('scanner.awaitingScan')}</div>
          ) : (
            scanHistory.map((scan) => (
              <div
                key={scan.id}
                onClick={() => onSelectEvent?.(scan)}
                className={`p-2.5 rounded-xl border text-xs flex items-center justify-between transition cursor-pointer ${
                  scan.success
                    ? 'bg-emerald-500/5 border-emerald-500/20 hover:bg-emerald-500/15 text-emerald-300'
                    : 'bg-rose-500/5 border-rose-500/20 hover:bg-rose-500/15 text-rose-300'
                }`}
              >
                <div className="flex items-center space-x-2.5 min-w-0">
                  {scan.success ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                  <div className="min-w-0 truncate">
                    <span className="font-mono font-bold text-foreground block truncate">{scan.code}</span>
                    <span className="text-[10px] opacity-80 block truncate">
                      {scan.type}: {scan.details}
                    </span>
                  </div>
                </div>
                <span className="font-mono text-[10px] opacity-60 shrink-0 ml-2">{scan.time}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-border mt-3 text-center">
        <span className="text-[11px] text-slate-400">{t('scanner.supportedFormats')}</span>
      </div>
    </div>
  );
};
