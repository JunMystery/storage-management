import React from 'react';
import { Location, Asset } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { ArrowRight, RotateCcw, CheckCircle2, ArrowRightLeft, MapPin, Server } from 'lucide-react';

interface ScannerModeRelocateProps {
  sourceLocation: Location | null;
  targetAsset: Asset | null;
  destinationLocation: Location | null;
  isExecuting: boolean;
  onReset: () => void;
  onConfirm: () => void;
}

export const ScannerModeRelocate: React.FC<ScannerModeRelocateProps> = ({
  sourceLocation,
  targetAsset,
  destinationLocation,
  isExecuting,
  onReset,
  onConfirm,
}) => {
  const { t } = useI18n();

  const currentStep = !sourceLocation ? 1 : !targetAsset ? 2 : !destinationLocation ? 3 : 4;

  return (
    <div className="bg-surface border border-border rounded-xl p-4 shadow-md space-y-4">
      {/* Step Progress Indicator */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
            <ArrowRightLeft className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-foreground">{t('scanner.relocateTitle')}</h4>
            <span className="text-[11px] text-emerald-400 font-semibold">
              {currentStep === 1 && t('scanner.relocateStep1Source')}
              {currentStep === 2 && t('scanner.relocateStep2Asset')}
              {currentStep === 3 && t('scanner.relocateStep3Dest')}
              {currentStep === 4 && t('scanner.relocateConfirmBtn')}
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

      {/* 3 Steps Pipeline Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Step 1: Source */}
        <div
          className={`p-3 rounded-xl border transition ${
            sourceLocation
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : currentStep === 1
              ? 'bg-surface-elevated border-emerald-500 animate-pulse'
              : 'bg-surface-elevated border-border opacity-60'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-1">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              <span>1. {t('scanner.sourceLocation')}</span>
            </span>
            {sourceLocation && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          </div>
          {sourceLocation ? (
            <div>
              <span className="font-bold text-xs text-foreground block truncate">{sourceLocation.name}</span>
              <span className="text-[10px] text-slate-400 font-mono block truncate">{sourceLocation.name_path}</span>
            </div>
          ) : (
            <span className="text-[11px] text-slate-500 italic block">{t('scanner.awaitingScan')}</span>
          )}
        </div>

        {/* Step 2: Target Asset */}
        <div
          className={`p-3 rounded-xl border transition ${
            targetAsset
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : currentStep === 2
              ? 'bg-surface-elevated border-emerald-500 animate-pulse'
              : 'bg-surface-elevated border-border opacity-60'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-1">
            <span className="flex items-center gap-1">
              <Server className="w-3.5 h-3.5 text-emerald-400" />
              <span>2. {t('scanner.targetAsset')}</span>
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

        {/* Step 3: Destination */}
        <div
          className={`p-3 rounded-xl border transition ${
            destinationLocation
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : currentStep === 3
              ? 'bg-surface-elevated border-emerald-500 animate-pulse'
              : 'bg-surface-elevated border-border opacity-60'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-1">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>3. {t('scanner.destinationLocation')}</span>
            </span>
            {destinationLocation && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          </div>
          {destinationLocation ? (
            <div>
              <span className="font-bold text-xs text-foreground block truncate">{destinationLocation.name}</span>
              <span className="text-[10px] text-slate-400 font-mono block truncate">{destinationLocation.name_path}</span>
            </div>
          ) : (
            <span className="text-[11px] text-slate-500 italic block">{t('scanner.awaitingScan')}</span>
          )}
        </div>
      </div>

      {/* Confirmation Bar */}
      {sourceLocation && targetAsset && destinationLocation && (
        <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-xl">
          <div className="text-xs text-emerald-300">
            <span className="font-bold">{targetAsset.asset_tag}</span>: {sourceLocation.name} <ArrowRight className="w-3 h-3 inline mx-1" /> <span className="font-bold">{destinationLocation.name}</span>
          </div>
          <button
            onClick={onConfirm}
            disabled={isExecuting}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow transition"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isExecuting ? '...' : t('scanner.relocateConfirmBtn')}</span>
          </button>
        </div>
      )}
    </div>
  );
};
