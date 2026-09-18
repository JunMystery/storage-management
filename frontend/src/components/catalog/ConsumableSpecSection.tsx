import React from 'react';
import { ComboBox } from '../common/ComboBox';
import { UOM_OPTIONS } from './catalogConstants';
import { useI18n } from '../../i18n/useI18n';

export interface ConsumableSpecSectionProps {
  unitOfMeasure: string;
  setUnitOfMeasure: (val: string) => void;
  minStockAlert: number;
  setMinStockAlert: (val: number) => void;
  maxStockLevel: number;
  setMaxStockLevel: (val: number) => void;
}

export const ConsumableSpecSection: React.FC<ConsumableSpecSectionProps> = ({
  unitOfMeasure,
  setUnitOfMeasure,
  minStockAlert,
  setMinStockAlert,
  maxStockLevel,
  setMaxStockLevel,
}) => {
  const { t } = useI18n();

  return (
    <div className="bg-surface-elevated/30 border border-emerald-500/20 p-3 rounded-xl space-y-3">
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-medium text-slate-300 mb-1">
            {t('modules.inventory.unit')}
          </label>
          <ComboBox
            options={UOM_OPTIONS}
            value={unitOfMeasure}
            onChange={setUnitOfMeasure}
            placeholder={t('catalog.uomPlaceholder')}
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-slate-300 mb-1">
            {t('modules.inventory.minAlert')}
          </label>
          <input
            type="number"
            min={0}
            value={minStockAlert}
            onChange={(e) => setMinStockAlert(Number(e.target.value))}
            className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-emerald-500 font-mono"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-slate-300 mb-1">
            {t('modules.inventory.maxLevel')}
          </label>
          <input
            type="number"
            min={0}
            value={maxStockLevel}
            onChange={(e) => setMaxStockLevel(Number(e.target.value))}
            className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-emerald-500 font-mono"
          />
        </div>
      </div>
    </div>
  );
};
