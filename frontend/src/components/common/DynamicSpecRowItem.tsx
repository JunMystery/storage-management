import React from 'react';
import { Trash2, Sparkles } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

export interface SpecRow {
  id: string;
  key: string;
  value: string;
  isPreset: boolean;
}

export const getContextualValuePlaceholder = (key: string, defaultPlaceholder: string, isVi: boolean): string => {
  const k = key.toLowerCase();
  if (k.includes('cpu') || k.includes('processor')) {
    return isVi ? 'vd: 2x Intel Xeon Gold 6330' : 'e.g. 2x Intel Xeon Gold 6330';
  }
  if (k.includes('ram') || k.includes('memory')) {
    return isVi ? 'vd: 256GB DDR4 ECC' : 'e.g. 256GB DDR4 ECC';
  }
  if (k.includes('storage') || k.includes('disk') || k.includes('drive') || k.includes('bays')) {
    return isVi ? 'vd: 2x 960GB NVMe + 6x 3.84TB SAS' : 'e.g. 2x 960GB NVMe + 6x 3.84TB SAS';
  }
  if (k.includes('raid')) {
    return isVi ? 'vd: PERC H755 Front / Smart Array' : 'e.g. PERC H755 Front / Smart Array';
  }
  if (k.includes('network') || k.includes('port') || k.includes('nic') || k.includes('interface')) {
    return isVi ? 'vd: 2x 10GbE SFP+ + 2x 1GbE RJ45' : 'e.g. 2x 10GbE SFP+ + 2x 1GbE RJ45';
  }
  if (k.includes('power') || k.includes('psu') || k.includes('supply')) {
    return isVi ? 'vd: 2x 1400W Titanium' : 'e.g. 2x 1400W Titanium';
  }
  if (k.includes('speed')) {
    return isVi ? 'vd: 1 Gbps / 10 Gbps / 25 Gbps' : 'e.g. 1 Gbps / 10 Gbps / 25 Gbps';
  }
  if (k.includes('capacity') || k.includes('throughput')) {
    return isVi ? 'vd: 176 Gbps / 3.2 Tbps' : 'e.g. 176 Gbps / 3.2 Tbps';
  }
  if (k.includes('budget') || k.includes('poe')) {
    return isVi ? 'vd: 437W / 740W' : 'e.g. 437W / 740W';
  }
  if (k.includes('voltage')) {
    return isVi ? 'vd: 200-240V AC' : 'e.g. 200-240V AC';
  }
  if (k.includes('current')) {
    return isVi ? 'vd: 16A / 32A' : 'e.g. 16A / 32A';
  }
  return defaultPlaceholder;
};

interface DynamicSpecRowItemProps {
  row: SpecRow;
  index: number;
  isVi: boolean;
  onRowChange: (index: number, field: 'key' | 'value', val: string) => void;
  onRemoveRow: (index: number) => void;
}

export const DynamicSpecRowItem: React.FC<DynamicSpecRowItemProps> = ({
  row,
  index,
  isVi,
  onRowChange,
  onRemoveRow,
}) => {
  const { t } = useI18n();

  return (
    <div className="flex items-center gap-2 p-1.5 bg-surface-elevated/60 border border-border rounded-xl">
      <div className="relative w-2/5">
        <input
          type="text"
          placeholder={t('catalog.specNamePlaceholder')}
          value={row.key}
          onChange={(e) => onRowChange(index, 'key', e.target.value)}
          className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-sky-500"
        />
        {row.isPreset && (
          <span className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center text-[9px] text-emerald-400 bg-emerald-500/15 px-1 py-0.5 rounded pointer-events-none">
            <Sparkles className="w-2.5 h-2.5 mr-0.5" />
            {t('catalog.presetBadge')}
          </span>
        )}
      </div>
      <div className="flex-1">
        <input
          type="text"
          placeholder={getContextualValuePlaceholder(row.key, t('catalog.specValuePlaceholder'), isVi)}
          value={row.value}
          onChange={(e) => onRowChange(index, 'value', e.target.value)}
          className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-sky-500"
        />
      </div>
      <button
        type="button"
        onClick={() => onRemoveRow(index)}
        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
        title={t('common.delete')}
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
