import React from 'react';
import { Asset } from '../../types';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';

interface UnmountedAssetSelectorProps {
  initialAsset?: Asset | null;
  availableAssets: Asset[];
  selectedAssetId: string;
  onSelectAssetId: (id: string) => void;
}

export const UnmountedAssetSelector: React.FC<UnmountedAssetSelectorProps> = ({
  initialAsset,
  availableAssets,
  selectedAssetId,
  onSelectAssetId,
}) => {
  const { t } = useI18n();
  const assetOptions: ComboBoxOption[] = availableAssets.map((a) => ({
    value: a.id,
    label: `${a.asset_tag} — ${a.manufacturer} ${a.model_name} (${a.form_factor_u}U)`,
    sublabel: `SN: ${a.serial_number}${a.primary_ip ? ` | IP: ${a.primary_ip}` : ''}`,
  }));

  return (
    <div>
      <label className="text-xs font-semibold text-slate-300 block mb-1.5">{t('assets.selectDevice')}</label>
      {initialAsset ? (
        <div className="bg-surface-elevated border border-border rounded-lg p-3 text-xs text-white">
          <span className="font-mono font-bold text-emerald-400">{initialAsset.asset_tag}</span> —{' '}
          {initialAsset.manufacturer} {initialAsset.model_name} ({initialAsset.form_factor_u}U)
        </div>
      ) : availableAssets.length === 0 ? (
        <div className="text-xs text-amber-400 bg-amber-950/30 border border-amber-500/30 p-3 rounded-lg">
          {t('assets.noUnmountedDevices')}
        </div>
      ) : (
        <ComboBox
          options={assetOptions}
          value={selectedAssetId}
          onChange={onSelectAssetId}
          placeholder={t('assets.searchSelectDevice')}
          searchPlaceholder={t('assets.searchDevicePlaceholder')}
        />
      )}
    </div>
  );
};
