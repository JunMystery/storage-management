import React from 'react';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';

export const DEVICE_TYPE_OPTIONS: ComboBoxOption[] = [
  { value: 'server', label: 'Server' },
  { value: 'switch', label: 'Switch' },
  { value: 'router', label: 'Router' },
  { value: 'firewall', label: 'Firewall' },
  { value: 'storage', label: 'Storage Array' },
  { value: 'pdu', label: 'PDU' },
  { value: 'patch_panel', label: 'Patch Panel' },
  { value: 'other', label: 'Other' },
];

interface AssetHardwareSpecSectionProps {
  deviceType: string;
  setDeviceType: (v: string) => void;
  formFactorU: number;
  setFormFactorU: (v: number) => void;
  powerWatts: number;
  setPowerWatts: (v: number) => void;
}

export const AssetHardwareSpecSection: React.FC<AssetHardwareSpecSectionProps> = ({
  deviceType,
  setDeviceType,
  formFactorU,
  setFormFactorU,
  powerWatts,
  setPowerWatts,
}) => {
  const { t } = useI18n();

  return (
    <>
      <div>
        <label className="block font-semibold text-slate-400 uppercase mb-1">
          {t('assets.deviceType')}
        </label>
        <ComboBox
          options={DEVICE_TYPE_OPTIONS}
          value={deviceType}
          onChange={setDeviceType}
          placeholder={t('assets.deviceType')}
          searchPlaceholder={t('assets.searchType')}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">
            {t('assets.formFactor')} (U)
          </label>
          <input
            type="number"
            min={1}
            max={12}
            value={formFactorU}
            onChange={(e) => setFormFactorU(Number(e.target.value))}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">
            {t('assets.powerWatts')}
          </label>
          <input
            type="number"
            min={0}
            step={10}
            value={powerWatts}
            onChange={(e) => setPowerWatts(Number(e.target.value))}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>
    </>
  );
};
