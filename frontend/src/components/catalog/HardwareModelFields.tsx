import React from 'react';
import { ComboBox } from '../common/ComboBox';
import { DEVICE_TYPE_OPTIONS } from './catalogConstants';
import { useI18n } from '../../i18n/useI18n';

export interface HardwareModelFieldsProps {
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
  specsTemplate: string;
  setSpecsTemplate: (val: string) => void;
}

export const HardwareModelFields: React.FC<HardwareModelFieldsProps> = ({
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
  specsTemplate,
  setSpecsTemplate,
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
            placeholder="e.g. Dell, Cisco, Supermicro"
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
            placeholder="e.g. PowerEdge R750"
            className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-sky-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-medium text-slate-300 mb-1">
            {t('modules.inventory.deviceType')} *
          </label>
          <ComboBox
            options={DEVICE_TYPE_OPTIONS}
            value={deviceType}
            onChange={setDeviceType}
            placeholder="Select type"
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
      </div>

      <div>
        <label className="block text-[11px] font-medium text-slate-300 mb-1">
          {t('modules.inventory.specsTemplate')} (JSON/Text)
        </label>
        <textarea
          rows={2}
          value={specsTemplate}
          onChange={(e) => setSpecsTemplate(e.target.value)}
          placeholder='{"cpu": "2x Xeon Gold", "ram_slots": 32, "nic_ports": 4}'
          className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-sky-500 font-mono"
        />
      </div>
    </div>
  );
};
