import React from 'react';
import { useI18n } from '../../i18n/useI18n';

interface QuickPartitionPreviewProps {
  partitionType: 'tier' | 'grid';
  totalSlots: number;
  tiersCount: number;
  compartmentsPerTier: number;
  tierCodePrefix: string;
  rows: number;
  cols: number;
  slotCodePrefix: string;
}

export const QuickPartitionPreview: React.FC<QuickPartitionPreviewProps> = ({
  partitionType,
  totalSlots,
  tiersCount,
  compartmentsPerTier,
  tierCodePrefix,
  rows,
  cols,
  slotCodePrefix,
}) => {
  const { t } = useI18n();

  return (
    <div className="mt-4 p-3 bg-surface-elevated/50 border border-border rounded-xl">
      <div className="text-xs font-semibold text-slate-300 mb-2 flex items-center justify-between">
        <span>{t('locations.previewPartitions', { count: totalSlots })}</span>
        <span className="text-[11px] font-mono text-emerald-400 font-bold">{totalSlots} units</span>
      </div>

      {partitionType === 'tier' ? (
        <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
          {Array.from({ length: Math.min(tiersCount, 6) }).map((_, ti) => (
            <div key={ti} className="flex items-center gap-1.5 p-1 bg-surface rounded-lg border border-border">
              <span className="text-[10px] font-mono font-bold text-slate-400 w-12 text-center">
                {tierCodePrefix}{String(ti + 1).padStart(2, '0')}
              </span>
              <div
                className="flex-1 grid gap-1"
                style={{
                  gridTemplateColumns: `repeat(${Math.min(compartmentsPerTier, 6)}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: Math.min(compartmentsPerTier, 6) }).map((_, ci) => (
                  <div
                    key={ci}
                    className="bg-surface-elevated border border-emerald-500/20 rounded py-1 text-center text-[10px] text-emerald-400 font-mono"
                  >
                    C{ci + 1}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          className="grid gap-1 max-h-40 overflow-y-auto"
          style={{ gridTemplateColumns: `repeat(${Math.min(cols, 6)}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: Math.min(rows, 6) }).map((_, ri) =>
            Array.from({ length: Math.min(cols, 6) }).map((_, ci) => (
              <div
                key={`${ri}-${ci}`}
                className="bg-surface border border-emerald-500/20 rounded p-1 text-center font-mono text-[10px] text-emerald-400"
              >
                {slotCodePrefix}{String.fromCharCode(65 + ri)}{ci + 1}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
