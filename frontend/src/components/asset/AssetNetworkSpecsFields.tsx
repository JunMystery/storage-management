import React from 'react';
import { DynamicSpecsEditor, PresetFieldItem } from '../common/DynamicSpecsEditor';
import { useI18n } from '../../i18n/useI18n';

interface AssetNetworkSpecsFieldsProps {
  primaryIP: string;
  setPrimaryIP: (v: string) => void;
  primaryMAC: string;
  setPrimaryMAC: (v: string) => void;
  mgmtIP: string;
  setMgmtIP: (v: string) => void;
  specsJSON: string;
  setSpecsJSON: (v: string) => void;
  notes: string;
  setNotes: (v: string) => void;
  presetFields?: Array<PresetFieldItem | string>;
  readOnlySpecs?: boolean;
}

export const AssetNetworkSpecsFields: React.FC<AssetNetworkSpecsFieldsProps> = ({
  primaryIP,
  setPrimaryIP,
  primaryMAC,
  setPrimaryMAC,
  mgmtIP,
  setMgmtIP,
  specsJSON,
  setSpecsJSON,
  notes,
  setNotes,
  presetFields = [],
  readOnlySpecs = false,
}) => {
  const { t } = useI18n();

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1 text-[11px]">
            {t('assets.primaryIp') || 'Primary IP'}
          </label>
          <input
            type="text"
            placeholder="192.168.1.100"
            value={primaryIP}
            onChange={(e) => setPrimaryIP(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono text-xs"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1 text-[11px]">
            {t('assets.primaryMac') || 'Primary MAC'}
          </label>
          <input
            type="text"
            placeholder="00:1A:2B:3C:4D:5E"
            value={primaryMAC}
            onChange={(e) => setPrimaryMAC(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono text-xs"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1 text-[11px]">
            {t('assets.mgmtIp') || 'Management IP (iDRAC/iLO)'}
          </label>
          <input
            type="text"
            placeholder="10.0.1.50"
            value={mgmtIP}
            onChange={(e) => setMgmtIP(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono text-xs"
          />
        </div>
      </div>

      {/* Dynamic Key-Value Hardware Specifications Editor */}
      <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-3">
        <DynamicSpecsEditor
          specsJson={specsJSON}
          onChange={setSpecsJSON}
          presetFields={presetFields}
          readOnly={readOnlySpecs}
          label={t('catalog.hardwareSpecs')}
          helperText={t('assets.specsHelper') || 'Tùy biến cấu hình phần cứng chi tiết của riêng thiết bị này'}
        />
      </div>

      <div>
        <label className="block font-semibold text-slate-400 uppercase mb-1 text-[11px]">
          {t('common.notes')}
        </label>
        <textarea
          rows={2}
          placeholder="Optional hardware details, provisioning notes, or physical rack tag..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 text-xs"
        />
      </div>
    </div>
  );
};
