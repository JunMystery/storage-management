import React from 'react';
import { Asset } from '../../types';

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
  return (
    <div>
      <label className="text-xs font-semibold text-slate-300 block mb-1.5">Select Hardware Device</label>
      {initialAsset ? (
        <div className="bg-surface-elevated border border-border rounded-lg p-3 text-xs text-white">
          <span className="font-mono font-bold text-emerald-400">{initialAsset.asset_tag}</span> —{' '}
          {initialAsset.manufacturer} {initialAsset.model_name} ({initialAsset.form_factor_u}U)
        </div>
      ) : availableAssets.length === 0 ? (
        <div className="text-xs text-amber-400 bg-amber-950/30 border border-amber-500/30 p-3 rounded-lg">
          No unmounted or in-stock hardware devices available. Register a device first.
        </div>
      ) : (
        <select
          value={selectedAssetId}
          onChange={(e) => onSelectAssetId(e.target.value)}
          className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
        >
          {availableAssets.map((a) => (
            <option key={a.id} value={a.id}>
              {a.asset_tag} — {a.manufacturer} {a.model_name} ({a.form_factor_u}U, SN: {a.serial_number})
            </option>
          ))}
        </select>
      )}
    </div>
  );
};
