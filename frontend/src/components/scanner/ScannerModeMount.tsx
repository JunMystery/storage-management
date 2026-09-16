import React from 'react';
import { Location, Asset } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { Layers, Server, RotateCcw, CheckCircle2 } from 'lucide-react';
import { ComboBox } from '../common/ComboBox';

interface ScannerModeMountProps {
  targetRack: Location | null;
  selectedU: number;
  targetAsset: Asset | null;
  isExecuting: boolean;
  onSelectU: (u: number) => void;
  onReset: () => void;
  onConfirm: () => void;
}

export const ScannerModeMount: React.FC<ScannerModeMountProps> = ({
  targetRack,
  selectedU,
  targetAsset,
  isExecuting,
  onSelectU,
  onReset,
  onConfirm,
}) => {
  const { t } = useI18n();

  const capacity = targetRack?.capacity_total || 42;
  const unitOptions = Array.from({ length: capacity }, (_, i) => ({
    value: String(i + 1),
    label: `Unit U${i + 1}`,
  }));

  const currentStep = !targetRack ? 1 : !targetAsset ? 2 : 3;

  return (
    <div className="bg-surface border border-border rounded-xl p-4 shadow-md space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-foreground">{t('scanner.mountTitle')}</h4>
            <span className="text-[11px] text-emerald-400 font-semibold">
              {currentStep === 1 && t('scanner.mountStep1Rack')}
              {currentStep === 2 && t('scanner.mountStep3Asset')}
              {currentStep === 3 && t('scanner.mountConfirmBtn')}
            </span>
          </div>
        </div>

        <button
          onClick={onReset}
          title={t('scanner.relocateReset')}
          className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white px-2 py-1 rounded-lg hover:bg-surface-elevated transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t('scanner.relocateReset')}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Step 1: Rack */}
        <div
          className={`p-3 rounded-xl border transition ${
            targetRack
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : 'bg-surface-elevated border-emerald-500 animate-pulse'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-1">
            <span className="flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>1. {t('scanner.targetRack')}</span>
            </span>
            {targetRack && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          </div>
          {targetRack ? (
            <div>
              <span className="font-bold text-xs text-foreground block truncate">{targetRack.name}</span>
              <span className="text-[10px] text-slate-400 font-mono block truncate">
                {targetRack.name_path} ({capacity}U)
              </span>
            </div>
          ) : (
            <span className="text-[11px] text-slate-500 italic block">{t('scanner.awaitingScan')}</span>
          )}
        </div>

        {/* Step 2: Slot Selection */}
        <div className="p-3 rounded-xl border bg-surface-elevated border-border">
          <span className="text-[11px] font-bold text-slate-400 mb-1.5 block">
            2. {t('scanner.selectRackUnit')}
          </span>
          <ComboBox
            options={unitOptions}
            value={String(selectedU)}
            onChange={(val) => onSelectU(Number(val) || 1)}
            disabled={!targetRack}
            placeholder={t('scanner.selectRackUnit')}
          />
        </div>

        {/* Step 3: Target Asset */}
        <div
          className={`p-3 rounded-xl border transition ${
            targetAsset
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : targetRack
              ? 'bg-surface-elevated border-emerald-500 animate-pulse'
              : 'bg-surface-elevated border-border opacity-60'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-1">
            <span className="flex items-center gap-1">
              <Server className="w-3.5 h-3.5 text-emerald-400" />
              <span>3. {t('scanner.targetAsset')}</span>
            </span>
            {targetAsset && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          </div>
          {targetAsset ? (
            <div>
              <span className="font-mono font-bold text-xs text-foreground block truncate">{targetAsset.asset_tag}</span>
              <span className="text-[10px] text-slate-400 block truncate">
                {targetAsset.manufacturer} {targetAsset.model_name}
              </span>
            </div>
          ) : (
            <span className="text-[11px] text-slate-500 italic block">{t('scanner.awaitingScan')}</span>
          )}
        </div>
      </div>

      {targetRack && targetAsset && (
        <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-xl">
          <div className="text-xs text-emerald-300">
            Mount <span className="font-bold">{targetAsset.asset_tag}</span> into{' '}
            <span className="font-bold">{targetRack.name}</span> {t('scanner.atSlot')} <span className="font-bold">U{selectedU}</span>
          </div>
          <button
            onClick={onConfirm}
            disabled={isExecuting}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow transition"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isExecuting ? '...' : t('scanner.mountConfirmBtn')}</span>
          </button>
        </div>
      )}
    </div>
  );
};
