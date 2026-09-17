import React, { useState } from 'react';
import { MapPin, MoreVertical, Layers, ArrowRightLeft, Info, Copy, Hash } from 'lucide-react';
import { Asset } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { useContextMenu, ContextMenuAction } from '../../context/ContextMenuContext';
import { getAssetStatusConfig } from '../../utils/assetStatusStyle';
import { AssetActionDialog } from './AssetActionDialog';

interface DirectlyPlacedEquipmentTableProps {
  assets: Asset[];
  locationName: string;
  isLoading: boolean;
  onSelectAsset: (asset: Asset) => void;
  onOpenMount?: (asset: Asset) => void;
  onOpenRelocate?: (asset?: Asset) => void;
}

export const DirectlyPlacedEquipmentTable: React.FC<DirectlyPlacedEquipmentTableProps> = ({
  assets,
  locationName,
  isLoading,
  onSelectAsset,
  onOpenMount,
  onOpenRelocate,
}) => {
  const { t } = useI18n();
  const { openContextMenu } = useContextMenu();
  const [dialogAsset, setDialogAsset] = useState<Asset | null>(null);

  const getAssetActions = (asset: Asset): ContextMenuAction[] => {
    const list: ContextMenuAction[] = [
      {
        id: 'inspect',
        label: t('assets.inspect') || 'View Details',
        icon: <Info className="w-4 h-4 text-emerald-400" />,
        onClick: () => onSelectAsset(asset),
        variant: 'primary',
      },
    ];
    if (onOpenMount) {
      list.push({
        id: 'mount',
        label: t('locations.mountDevice') || 'Mount to Rack',
        icon: <Layers className="w-4 h-4 text-emerald-400" />,
        onClick: () => onOpenMount(asset),
      });
    }
    if (onOpenRelocate) {
      list.push({
        id: 'relocate',
        label: t('assets.relocate') || 'Move / Relocate',
        icon: <ArrowRightLeft className="w-4 h-4 text-sky-400" />,
        onClick: () => onOpenRelocate(asset),
      });
    }
    list.push(
      {
        id: 'copy-tag',
        label: t('assets.copyTag') || 'Copy Asset Tag',
        icon: <Copy className="w-4 h-4 text-slate-400" />,
        onClick: () => navigator.clipboard.writeText(asset.asset_tag),
        divider: true,
      },
      {
        id: 'copy-sn',
        label: t('assets.copySerial') || 'Copy Serial Number',
        icon: <Hash className="w-4 h-4 text-slate-400" />,
        onClick: () => navigator.clipboard.writeText(asset.serial_number),
      }
    );
    return list;
  };

  return (
    <div className="space-y-2 pt-2">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">
          {t('locations.directlyPlacedEquipment')} ({assets.length})
        </span>
      </div>

      <div className="table-container">
        <table className="w-full text-left text-xs">
          <thead className="table-head-row">
            <tr>
              <th className="table-head-cell">{t('assets.assetTag')}</th>
              <th className="table-head-cell">{t('assets.model')}</th>
              <th className="table-head-cell">{t('assets.category')}</th>
              <th className="table-head-cell">{t('assets.serialNumber')}</th>
              <th className="table-head-cell text-right w-16">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border font-sans">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-400">{t('locations.loadingAssets')}</td>
              </tr>
            ) : assets.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400 space-y-2">
                  <MapPin className="w-6 h-6 text-slate-600 mx-auto" />
                  <p className="text-xs">
                    {(t('locations.noDirectEquipment') || 'No direct equipment assigned to {name}.').replace('{name}', locationName)}
                  </p>
                  {onOpenRelocate && (
                    <button
                      onClick={() => onOpenRelocate()}
                      className="px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold shadow transition"
                    >
                      {(t('locations.placeAssetOnLocation') || '+ Place Asset on {name}').replace('{name}', locationName)}
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              assets.map((asset) => {
                const statusConfig = getAssetStatusConfig(asset.status, t);
                return (
                  <tr
                    key={asset.id}
                    onClick={() => onSelectAsset(asset)}
                    onContextMenu={(e) => openContextMenu(e, getAssetActions(asset), asset.asset_tag)}
                    className="hover:bg-surface-elevated/60 transition-colors cursor-pointer group"
                    title="Click to view profile, right-click for actions"
                  >
                    {/* 1. Asset Tag with Status Indicator Dot & Colored Text */}
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${statusConfig.dotColor} shadow-sm animate-pulse cursor-help`}
                          title={`${t('common.status')}: ${statusConfig.label}`}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <span className={`font-mono font-bold ${statusConfig.textColor} group-hover:underline`}>
                          {asset.asset_tag}
                        </span>
                      </div>
                    </td>

                    {/* 2. Model */}
                    <td className="py-2.5 px-3">
                      <span className="font-semibold text-white block truncate max-w-[240px]">
                        {asset.manufacturer ? `${asset.manufacturer} ` : ''}{asset.model_name}
                      </span>
                    </td>

                    {/* 3. Cat */}
                    <td className="py-2.5 px-3 text-slate-300 capitalize">
                      {asset.category_path || asset.device_type} ({asset.form_factor_u}U)
                    </td>

                    {/* 4. SN */}
                    <td className="py-2.5 px-3 font-mono text-slate-300">
                      {asset.serial_number || '—'}
                    </td>

                    {/* 5. 3 Dots Action Dialog Trigger */}
                    <td className="py-2.5 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setDialogAsset(asset)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition active:scale-95"
                        title={t('common.actions')}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Asset Action Dialog (Opened by 3 dots button) */}
      <AssetActionDialog
        isOpen={Boolean(dialogAsset)}
        asset={dialogAsset}
        onClose={() => setDialogAsset(null)}
        onSelectAsset={onSelectAsset}
        onOpenMount={onOpenMount}
        onOpenRelocate={onOpenRelocate}
      />
    </div>
  );
};
