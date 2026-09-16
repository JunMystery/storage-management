import React from 'react';
import { Asset, Location } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { Server, MapPin, ExternalLink, X, Cpu } from 'lucide-react';
import { getAssetStatusConfig } from '../../utils/assetStatusStyle';

interface ScannerModeInspectorProps {
  inspectedAsset: Asset | null;
  inspectedLocation: Location | null;
  onOpenAssetDrawer: (asset: Asset) => void;
  onClear: () => void;
}

export const ScannerModeInspector: React.FC<ScannerModeInspectorProps> = ({
  inspectedAsset,
  inspectedLocation,
  onOpenAssetDrawer,
  onClear,
}) => {
  const { t } = useI18n();

  if (!inspectedAsset && !inspectedLocation) {
    return (
      <div className="bg-surface border border-dashed border-border rounded-xl p-5 text-center flex flex-col items-center justify-center min-h-[140px]">
        <Cpu className="w-8 h-8 text-slate-500 mb-2" />
        <h4 className="text-xs font-bold text-foreground">{t('scanner.inspectorTitle')}</h4>
        <p className="text-[11px] text-slate-400 mt-1 max-w-md">{t('scanner.inspectorPrompt')}</p>
      </div>
    );
  }

  const assetStatusConfig = inspectedAsset ? getAssetStatusConfig(inspectedAsset.status, t) : null;

  return (
    <div className="bg-surface border border-emerald-500/30 rounded-xl p-4 shadow-md relative">
      <button
        onClick={onClear}
        className="absolute top-3 right-3 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-surface-elevated"
      >
        <X className="w-4 h-4" />
      </button>

      {inspectedAsset && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Server className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${assetStatusConfig?.dotColor || 'bg-slate-400'}`} />
                <span className={`font-mono font-bold text-sm ${assetStatusConfig?.textColor || 'text-white'}`}>
                  {inspectedAsset.asset_tag}
                </span>
                <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${assetStatusConfig?.badgeBg || 'bg-slate-800'} ${assetStatusConfig?.badgeBorder || 'border-slate-700'} ${assetStatusConfig?.textColor || 'text-slate-300'}`}>
                  {assetStatusConfig?.label || inspectedAsset.status}
                </span>
              </div>
              <p className="text-xs text-foreground font-semibold">
                {inspectedAsset.manufacturer} {inspectedAsset.model_name}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] bg-surface-elevated p-2.5 rounded-lg border border-border">
            <div>
              <span className="text-slate-400 block text-[10px]">{t('scanner.serialNumber')}</span>
              <span className="font-mono text-white font-medium">{inspectedAsset.serial_number || '—'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">{t('scanner.formFactor')}</span>
              <span className="text-white font-medium">{inspectedAsset.form_factor_u ? `${inspectedAsset.form_factor_u}U` : '1U'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">{t('scanner.currentLocation')}</span>
              <span className="text-emerald-400 font-medium truncate block">
                {inspectedAsset.location_id ? `ID: ${inspectedAsset.location_id.slice(0, 12)}...` : t('scanner.unassigned')}
              </span>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              onClick={() => onOpenAssetDrawer(inspectedAsset)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{t('scanner.openDrawer')}</span>
            </button>
          </div>
        </div>
      )}

      {inspectedLocation && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <MapPin className="w-4 h-4" />
            </span>
            <div>
              <span className="font-bold text-sm text-foreground">{inspectedLocation.name}</span>
              <span className="text-[10px] ml-2 uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                {inspectedLocation.location_type}
              </span>
              <p className="text-xs text-slate-400 font-mono mt-0.5">{inspectedLocation.name_path}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] bg-surface-elevated p-2.5 rounded-lg border border-border">
            <div>
              <span className="text-slate-400 block text-[10px]">{t('scanner.barcodeOrCode')}</span>
              <span className="font-mono text-cyan-300 font-medium">{inspectedLocation.barcode || inspectedLocation.code || '—'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">{t('scanner.capacity')}</span>
              <span className="text-white font-medium">{inspectedLocation.capacity_total ? `${inspectedLocation.capacity_total} Units` : '—'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">{t('scanner.hierarchyLevel')}</span>
              <span className="text-white font-medium">{t('scanner.depth')} {inspectedLocation.level_depth}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
