import React from 'react';
import { Layers } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface PackagingConversionBoxProps {
  packageUnit: string;
  unitOfMeasure: string;
  packageSize: number;
  onPackageSizeChange: (val: number) => void;
}

export const PackagingConversionBox: React.FC<PackagingConversionBoxProps> = ({
  packageUnit,
  unitOfMeasure,
  packageSize,
  onPackageSizeChange,
}) => {
  const { t } = useI18n();

  if (packageUnit === 'none') return null;

  return (
    <div className="p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl space-y-2">
      <div className="flex items-center space-x-2 text-emerald-400 font-semibold text-xs">
        <Layers className="w-4 h-4" />
        <span>{t('inventory.conversionConfig')}</span>
      </div>
      <div>
        <label className="block text-[11px] text-slate-300 mb-1">
          {t('inventory.capacityPer', { packageUnit, unitOfMeasure })}
        </label>
        <input
          type="number"
          step="any"
          min="0.1"
          value={packageSize}
          onChange={(e) => onPackageSizeChange(parseFloat(e.target.value) || 0)}
          placeholder="e.g. 305"
          className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-1.5 text-xs text-foreground font-mono focus:outline-none focus:border-emerald-500"
        />
        <p className="text-[10px] text-slate-400 mt-1">
          1 {packageUnit} = {packageSize} {unitOfMeasure}. System will display both total {unitOfMeasure} and full/open {packageUnit} counts.
        </p>
      </div>
    </div>
  );
};
