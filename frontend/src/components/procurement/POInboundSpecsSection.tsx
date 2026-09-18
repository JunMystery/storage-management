import React from 'react';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';

interface POInboundSpecsSectionProps {
  itemOptions: ComboBoxOption[];
  selectedSKU: string;
  onSelectSKU: (sku: string) => void;
  manufacturer: string;
  onManufacturerChange: (m: string) => void;
  modelName: string;
  onModelNameChange: (m: string) => void;
  formFactorU: number;
  onFormFactorUChange: (u: number) => void;
  powerWatts: number;
  onPowerWattsChange: (w: number) => void;
  purchaseCost: number;
  onPurchaseCostChange: (c: number) => void;
}

export const POInboundSpecsSection: React.FC<POInboundSpecsSectionProps> = ({
  itemOptions,
  selectedSKU,
  onSelectSKU,
  manufacturer,
  onManufacturerChange,
  modelName,
  onModelNameChange,
  formFactorU,
  onFormFactorUChange,
  powerWatts,
  onPowerWattsChange,
  purchaseCost,
  onPurchaseCostChange,
}) => {
  const { t } = useI18n();

  return (
    <div className="bg-surface-elevated/40 border border-border p-3 rounded-xl space-y-2.5">
      <label className="font-semibold text-foreground block">2. Shared Device Catalog Specs</label>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div>
          <span className="text-slate-400 block mb-0.5">Catalog Blueprint SKU</span>
          <ComboBox
            options={itemOptions}
            value={selectedSKU}
            onChange={onSelectSKU}
            placeholder={t('procurement.chooseBlueprintSku')}
            searchPlaceholder={t('procurement.searchSku')}
          />
        </div>
        <div>
          <span className="text-slate-400 block mb-0.5">Manufacturer *</span>
          <input
            type="text"
            value={manufacturer}
            onChange={(e) => onManufacturerChange(e.target.value)}
            className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-foreground placeholder-slate-400"
          />
        </div>
        <div>
          <span className="text-slate-400 block mb-0.5">Model Name *</span>
          <input
            type="text"
            value={modelName}
            onChange={(e) => onModelNameChange(e.target.value)}
            className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-foreground placeholder-slate-400"
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <span className="text-slate-400 block mb-0.5">Form (U)</span>
            <input
              type="number"
              min="1"
              max="10"
              value={formFactorU}
              onChange={(e) => onFormFactorUChange(Number(e.target.value))}
              className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-foreground"
            />
          </div>
          <div>
            <span className="text-slate-400 block mb-0.5">Power (W)</span>
            <input
              type="number"
              value={powerWatts}
              onChange={(e) => onPowerWattsChange(Number(e.target.value))}
              className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-foreground"
            />
          </div>
          <div>
            <span className="text-slate-400 block mb-0.5">Cost ($)</span>
            <input
              type="number"
              value={purchaseCost}
              onChange={(e) => onPurchaseCostChange(Number(e.target.value))}
              className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-foreground"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
