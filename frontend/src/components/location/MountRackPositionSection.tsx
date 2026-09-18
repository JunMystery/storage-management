import React from 'react';
import { Asset } from '../../types';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';

export interface MountRackPositionSectionProps {
  isZeroU: boolean;
  maxU: number;
  uStart: number;
  setUStart: (v: number) => void;
  mode: 'mount' | 'reserve';
  reserveHeight: number;
  setReserveHeight: (v: number) => void;
  selectedAsset?: Asset;
  rackFaceOptions: ComboBoxOption[];
  rackFace: 'front' | 'rear' | 'both' | 'zero_u_left' | 'zero_u_right';
  setRackFace: (v: 'front' | 'rear' | 'both' | 'zero_u_left' | 'zero_u_right') => void;
  isFullDepth: boolean;
  setIsFullDepth: (v: boolean) => void;
}

export const MountRackPositionSection: React.FC<MountRackPositionSectionProps> = ({
  isZeroU,
  maxU,
  uStart,
  setUStart,
  mode,
  reserveHeight,
  setReserveHeight,
  selectedAsset,
  rackFaceOptions,
  rackFace,
  setRackFace,
  isFullDepth,
  setIsFullDepth,
}) => {
  const { t } = useI18n();

  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="text-xs font-semibold text-slate-400 block mb-1.5">
          {isZeroU ? t('locations.zeroU') : `U Slot (1 - ${maxU})`}
        </label>
        <input
          type="number"
          min={isZeroU ? 0 : 1}
          max={isZeroU ? 10 : maxU}
          value={uStart}
          onChange={(e) => setUStart(parseInt(e.target.value) || (isZeroU ? 0 : 1))}
          className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500"
        />
        {mode === 'reserve' && !isZeroU && (
          <div className="mt-2">
            <label className="text-[11px] text-slate-400 block mb-1">
              Height ({t('locations.capacityUnits')} U)
            </label>
            <input
              type="number"
              min={1}
              max={maxU}
              value={reserveHeight}
              onChange={(e) => setReserveHeight(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full bg-surface border border-border rounded-xl px-3 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500"
            />
          </div>
        )}
        {mode === 'mount' && selectedAsset && selectedAsset.form_factor_u > 1 && (
          <span className="text-[10px] text-slate-400 mt-1 block font-mono">
            Occupies U{uStart} - U{uStart + selectedAsset.form_factor_u - 1} ({selectedAsset.form_factor_u}U)
          </span>
        )}
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-400 block mb-1.5">{t('locations.depth')}</label>
        <ComboBox
          options={rackFaceOptions}
          value={rackFace}
          onChange={(v) => setRackFace(v as any)}
          placeholder={t('assets.selectMountingFace')}
        />

        {!isZeroU && (
          <div className="mt-3">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
              <input
                type="checkbox"
                checked={isFullDepth}
                onChange={(e) => setIsFullDepth(e.target.checked)}
                className="rounded border-border text-emerald-500 focus:ring-0"
              />
              <span className="font-semibold">{t('locations.fullDepth')}</span>
            </label>
            <span className="text-[10px] text-slate-500 block mt-0.5">
              {isFullDepth ? t('locations.fullDepthDesc') : t('locations.halfDepthDesc')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
