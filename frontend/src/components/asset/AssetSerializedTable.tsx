import React from 'react';
import { Asset } from '../../types';
import { Server, CheckSquare, Square, MinusSquare, Info, Layers, ArrowRightLeft, Edit, Trash2 } from 'lucide-react';
import { usePagination } from '../../hooks/usePagination';
import { Pagination } from '../common/Pagination';
import { TableSkeleton } from '../common/TableSkeleton';
import { TableEmptyState } from '../common/TableEmptyState';
import { ItemThumbnail } from '../common/ItemThumbnail';
import { AssetRowActionMenu } from './AssetRowActionMenu';
import { useI18n } from '../../i18n/useI18n';
import { useContextMenu, ContextMenuAction } from '../../context/ContextMenuContext';
import { getLeafCategory } from '../../lib/formatCategory';

interface AssetSerializedTableProps {
  assets: Asset[];
  isLoading: boolean;
  selectedAssetIds?: string[];
  onToggleSelect?: (id: string) => void;
  onSelectAll?: () => void;
  onOpenMount: (asset: Asset) => void;
  onOpenRelocate: (asset: Asset) => void;
  onEditAsset: (asset: Asset) => void;
  onDeleteAsset: (id: string, tag: string) => void;
  onInspectAsset: (asset: Asset) => void;
}

export const AssetSerializedTable: React.FC<AssetSerializedTableProps> = ({
  assets,
  isLoading,
  selectedAssetIds = [],
  onToggleSelect,
  onSelectAll,
  onOpenMount,
  onOpenRelocate,
  onEditAsset,
  onDeleteAsset,
  onInspectAsset,
}) => {
  const { t } = useI18n();
  const { openContextMenu } = useContextMenu();
  const {
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    pageSize,
    paginatedItems,
    goToPage,
    setPageSize,
  } = usePagination(assets, { initialPageSize: 20 });

  const isAllSelected = paginatedItems.length > 0 && paginatedItems.every((a) => selectedAssetIds.includes(a.id));
  const isPartiallySelected = paginatedItems.some((a) => selectedAssetIds.includes(a.id)) && !isAllSelected;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'deployed':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            {t('assets.deployed')}
          </span>
        );
      case 'in_stock':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/30">
            {t('assets.inStock')}
          </span>
        );
      case 'in_repair':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            {t('assets.inRepair')}
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-800 text-slate-400 border border-slate-700">
            {status}
          </span>
        );
    }
  };

  const getAssetRowActions = (asset: Asset): ContextMenuAction[] => [
    {
      id: 'inspect',
      label: t('assets.inspect') || 'View Details',
      icon: <Info className="w-4 h-4 text-emerald-400" />,
      onClick: () => onInspectAsset(asset),
      variant: 'primary',
    },
    {
      id: 'mount',
      label: asset.rack_unit_start ? t('assets.mount') : t('assets.mount'),
      icon: <Layers className="w-4 h-4 text-emerald-400" />,
      onClick: () => onOpenMount(asset),
    },
    {
      id: 'relocate',
      label: t('assets.move'),
      icon: <ArrowRightLeft className="w-4 h-4 text-purple-400" />,
      onClick: () => onOpenRelocate(asset),
    },
    {
      id: 'edit',
      label: t('assets.edit') || 'Edit Asset',
      icon: <Edit className="w-4 h-4 text-sky-400" />,
      onClick: () => onEditAsset(asset),
    },
    {
      id: 'delete',
      label: t('assets.delete') || 'Delete Device',
      icon: <Trash2 className="w-4 h-4 text-rose-400" />,
      onClick: () => onDeleteAsset(asset.id, asset.asset_tag),
      variant: 'danger',
      divider: true,
    },
  ];

  return (
    <div className="table-container">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="table-head-row">
            <tr>
              {onToggleSelect && (
                <th className="table-head-cell w-8 text-center">
                  <button
                    type="button"
                    onClick={onSelectAll}
                    className="text-slate-400 hover:text-emerald-400 active:scale-75 transition inline-flex items-center justify-center"
                    title={isAllSelected ? t('common.deselectAll') : t('common.selectAll')}
                  >
                    {isAllSelected ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400" />
                    ) : isPartiallySelected ? (
                      <MinusSquare className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-500" />
                    )}
                  </button>
                </th>
              )}
              <th className="table-head-cell">{t('assets.assetTag')}</th>
              <th className="table-head-cell">{t('assets.model')}</th>
              <th className="table-head-cell">{t('assets.category')}</th>
              <th className="table-head-cell">{t('assets.placement')}</th>
              <th className="table-head-cell">{t('assets.ipAddress')}</th>
              <th className="table-head-cell">{t('common.status')}</th>
              <th className="table-head-cell text-right">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60 text-foreground">
            {isLoading ? (
              <TableSkeleton columns={7} rows={7} showCheckbox={Boolean(onToggleSelect)} />
            ) : assets.length === 0 ? (
              <TableEmptyState
                colSpan={8}
                icon={<Server className="w-6 h-6 text-emerald-400" />}
                title={t('assets.noMatchingAssets') || 'No Assets Found'}
                description={t('assets.subtitle')}
              />
            ) : (
              paginatedItems.map((asset, rIdx) => {
                const isSelected = selectedAssetIds.includes(asset.id);
                return (
                  <tr
                    key={asset.id}
                    onClick={() => onInspectAsset(asset)}
                    onContextMenu={(e) => openContextMenu(e, getAssetRowActions(asset), asset.asset_tag)}
                    style={{ animationDelay: `${Math.min(rIdx * 30, 240)}ms` }}
                    className={`transition-colors cursor-pointer group select-none animate-row-enter ${
                      isSelected
                        ? 'bg-emerald-500/10 hover:bg-emerald-500/15 border-l-2 border-emerald-500'
                        : 'hover:bg-surface-elevated/70'
                    }`}
                  >
                    {onToggleSelect && (
                      <td className="py-2.5 px-2 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => onToggleSelect(asset.id)}
                          className="text-slate-400 hover:text-emerald-400 active:scale-75 transition inline-flex items-center justify-center"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-3.5 h-3.5 text-emerald-400 animate-spring-pop" />
                          ) : (
                            <Square className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-400" />
                          )}
                        </button>
                      </td>
                    )}
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-400 group-hover:underline truncate">
                      <div className="flex items-center gap-2.5">
                        <ItemThumbnail imageUrl={asset.image_url} alt={asset.asset_tag} deviceType={asset.device_type} />
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span>{asset.asset_tag}</span>
                          {asset.department_code && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-sans font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                              {asset.department_code}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 min-w-0">
                      <span className="font-semibold text-foreground block truncate">{asset.manufacturer} {asset.model_name}</span>
                      <span className="text-[10px] text-slate-400 font-mono block truncate">SN: {asset.serial_number}</span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-300 capitalize truncate" title={getLeafCategory(asset.category_path) || asset.device_type}>
                      {getLeafCategory(asset.category_path) || asset.device_type || t('inventory.generalCategory')}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-400 truncate">
                      {asset.rack_unit_start ? `U${asset.rack_unit_start} (${asset.rack_face})` : 'Unmounted'}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-300 truncate">
                      {asset.primary_ip || <span className="text-slate-600">—</span>}
                    </td>
                    <td className="py-2.5 px-3 overflow-hidden">{getStatusBadge(asset.status)}</td>
                    <td className="py-2.5 px-2 text-right">
                      <AssetRowActionMenu
                        asset={asset}
                        onOpenMount={onOpenMount}
                        onOpenRelocate={onOpenRelocate}
                        onEditAsset={onEditAsset}
                        onDeleteAsset={onDeleteAsset}
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        pageSize={pageSize}
        onPageChange={goToPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
};
