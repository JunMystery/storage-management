import React from 'react';
import { ComboBox } from '../common/ComboBox';
import { DEVICE_TYPE_OPTIONS } from './catalogConstants';
import { useI18n } from '../../i18n/useI18n';
import { DynamicSpecsEditor, PresetFieldItem } from '../common/DynamicSpecsEditor';

export interface HardwareModelSpecSectionProps {
  manufacturer: string;
  setManufacturer: (val: string) => void;
  modelName: string;
  setModelName: (val: string) => void;
  deviceType: string;
  setDeviceType: (val: string) => void;
  formFactorU: number;
  setFormFactorU: (val: number) => void;
  powerWatts: number;
  setPowerWatts: (val: number) => void;
  isFullDepth?: boolean;
  setIsFullDepth?: (val: boolean) => void;
  specsTemplate: string;
  setSpecsTemplate: (val: string) => void;
  presetFields?: Array<PresetFieldItem | string>;
}

export const HardwareModelSpecSection: React.FC<HardwareModelSpecSectionProps> = ({
  manufacturer,
  setManufacturer,
  modelName,
  setModelName,
  deviceType,
  setDeviceType,
  formFactorU,
  setFormFactorU,
  powerWatts,
  setPowerWatts,
  isFullDepth = true,
  setIsFullDepth,
  specsTemplate,
  setSpecsTemplate,
  presetFields = [],
}) => {
  const { t } = useI18n();

  return (
    <div className="bg-surface-elevated/30 border border-sky-500/20 p-3 rounded-xl space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-medium text-slate-300 mb-1">
            {t('modules.inventory.manufacturer')} *
          </label>
          <input
            type="text"
            required
            value={manufacturer}
            onChange={(e) => setManufacturer(e.target.value)}
            placeholder={t('catalog.manufacturerPlaceholder')}
            className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-sky-500"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-slate-300 mb-1">
            {t('modules.inventory.modelName')} *
          </label>
          <input
            type="text"
            required
            value={modelName}
            onChange={(e) => setModelName(e.target.value)}
            placeholder={t('catalog.modelNamePlaceholder')}
            className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-sky-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-medium text-slate-300 mb-1">
            {t('modules.inventory.deviceType')} *
          </label>
          <ComboBox
            options={DEVICE_TYPE_OPTIONS}
            value={deviceType}
            onChange={setDeviceType}
            placeholder={t('catalog.deviceTypePlaceholder')}
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-slate-300 mb-1">
            {t('modules.inventory.formFactorU')}
          </label>
          <input
            type="number"
            min={1}
            max={48}
            value={formFactorU}
            onChange={(e) => setFormFactorU(Number(e.target.value))}
            className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-sky-500 font-mono"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-slate-300 mb-1">
            {t('modules.inventory.powerWatts')}
          </label>
          <input
            type="number"
            min={0}
            value={powerWatts}
            onChange={(e) => setPowerWatts(Number(e.target.value))}
            className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-sky-500 font-mono"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-slate-300 mb-1">
            {t('catalog.depthLabel')}
          </label>
          <ComboBox
            options={[
              { value: 'true', label: t('catalog.fullDepthOption') },
              { value: 'false', label: t('catalog.halfDepthOption') },
            ]}
            value={isFullDepth ? 'true' : 'false'}
            onChange={(val) => setIsFullDepth && setIsFullDepth(val === 'true')}
            placeholder={t('catalog.depthPlaceholder')}
            searchable={false}
          />
        </div>
      </div>

      {/* Dynamic Specs Form Editor - Replaces Raw JSON Textarea */}
      <div className="pt-2 border-t border-border/60">
        <DynamicSpecsEditor
          specsJson={specsTemplate}
          onChange={setSpecsTemplate}
          presetFields={presetFields}
          label={t('catalog.modelSpecifications')}
          helperText={t('catalog.modelSpecificationsHelp')}
        />
      </div>
    </div>
  );
};
