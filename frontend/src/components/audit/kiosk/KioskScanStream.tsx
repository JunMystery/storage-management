import React from 'react';
import { Clock } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';

export interface AuditScanRecord {
  id: string;
  cycle_count_id: string;
  item_id: string;
  sku: string;
  item_name: string;
  location_name?: string;
  barcode_scanned: string;
  counted_qty: number;
  scanned_by_type: 'staff' | 'worker';
  scanned_by_name: string;
  created_at: string;
}

interface KioskScanStreamProps {
  scanHistory: AuditScanRecord[];
}

export const KioskScanStream: React.FC<KioskScanStreamProps> = ({ scanHistory }) => {
  const { t } = useI18n();

  return (
    <div className="bg-card border border-border rounded-2xl p-4 shadow-sm flex flex-col space-y-3">
      <div className="flex items-center justify-between border-b border-border pb-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center space-x-1.5">
          <Clock className="w-4 h-4 text-primary" />
          <span>{t('locations.recentScans')} ({scanHistory.length})</span>
        </h3>
      </div>

      <div className="space-y-2 overflow-y-auto max-h-[500px]">
        {scanHistory.length === 0 ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            {t('locations.noScansYet')}
          </div>
        ) : (
          scanHistory.map((rec) => (
            <div
              key={rec.id}
              className="p-3 bg-surface-elevated border border-border rounded-xl flex items-center justify-between text-xs transition-all hover:border-emerald-500/30"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center space-x-1.5">
                  <span className="font-mono font-bold text-foreground truncate">
                    {rec.sku}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                    rec.scanned_by_type === 'worker'
                      ? 'bg-amber-500/10 text-amber-400'
                      : 'bg-blue-500/10 text-blue-400'
                  }`}>
                    {rec.scanned_by_type === 'worker' ? '👷 ' : '👤 '}
                    {rec.scanned_by_name}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground truncate">{rec.item_name}</p>
                {rec.location_name && (
                  <p className="text-[10px] text-slate-500 font-mono">{rec.location_name}</p>
                )}
              </div>

              <div className="text-right shrink-0 pl-2">
                <span className="inline-block px-2 py-0.5 bg-emerald-500/10 text-emerald-400 font-bold font-mono rounded">
                  +{rec.counted_qty}
                </span>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {new Date(rec.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
