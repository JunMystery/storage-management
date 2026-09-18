import React from 'react';
import { Cpu } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface ReceiveHardwareSerialSectionProps {
  isSerialized: boolean;
  parsedSerialsCount: number;
  receiveQty: number;
  snInput: string;
  onSnInputChange: (val: string) => void;
  tagPrefix: string;
  onTagPrefixChange: (val: string) => void;
}

export const ReceiveHardwareSerialSection: React.FC<ReceiveHardwareSerialSectionProps> = ({
  isSerialized,
  parsedSerialsCount,
  receiveQty,
  snInput,
  onSnInputChange,
  tagPrefix,
  onTagPrefixChange,
}) => {
  const { t } = useI18n();

  if (!isSerialized) return null;

  return (
    <div className="bg-surface-elevated/40 border border-border p-3 rounded-xl space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
          <Cpu className="w-4 h-4" />
          <span>{t('modules.inventory.hardwareAssetModel')} Intake</span>
        </div>
        <span className="text-[11px] text-slate-400 font-mono">
          {parsedSerialsCount}/{receiveQty} SNs
        </span>
      </div>
      <p className="text-[11px] text-slate-400">
        Each unit will be provisioned as a tracked Hardware Asset with status{' '}
        <code className="text-emerald-400 font-mono">in_stock</code> at the staging location.
      </p>
      <div className="grid grid-cols-3 gap-2">
        <div className="col-span-2">
          <label className="block font-medium text-slate-400 mb-1 text-[10px]">
            {t('procurement.serialNumbersInput')} (scan or paste)
          </label>
          <textarea
            rows={3}
            value={snInput}
            onChange={(e) => onSnInputChange(e.target.value)}
            placeholder={`SN-001\nSN-002`}
            className="w-full bg-surface border border-border rounded-lg p-2 font-mono text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="block font-medium text-slate-400 mb-1 text-[10px]">
            {t('procurement.assetTagPrefix')}
          </label>
          <input
            type="text"
            value={tagPrefix}
            onChange={(e) => onTagPrefixChange(e.target.value)}
            className="w-full bg-surface border border-border rounded-lg px-2 py-1.5 font-mono text-foreground focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>
    </div>
  );
};
