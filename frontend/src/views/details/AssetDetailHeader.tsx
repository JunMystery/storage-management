import React from 'react';
import { Asset } from '../../types';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import {
  Edit,
  Layers,
  Trash2,
  ShieldAlert,
  CheckCircle2,
  SlidersHorizontal,
  Shield,
} from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface AssetDetailHeaderProps {
  asset: Asset;
  onBack: () => void;
  onMount: (asset: Asset) => void;
  onRelocate: (asset: Asset) => void;
  onOpenWarranty: () => void;
  onEdit: (asset: Asset) => void;
  onDelete: (id: string, tag: string) => void;
}

export const AssetDetailHeader: React.FC<AssetDetailHeaderProps> = ({
  asset,
  onBack,
  onMount,
  onRelocate,
  onOpenWarranty,
  onEdit,
  onDelete,
}) => {
  const { t } = useI18n();

  const isDeployed = asset.status === 'deployed';
  const isInStock = asset.status === 'in_stock';
  const isInRepair = asset.status === 'in_repair';
  const isUnderWarranty = asset.status === 'under_warranty';

  const statusBadge = (
    <span
      className={
        'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border shadow-sm transition-all ' +
        (isDeployed
          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
          : isInStock
          ? 'bg-purple-500/10 text-purple-400 border-purple-500/30'
          : isInRepair
          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
          : isUnderWarranty
          ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
          : 'bg-rose-500/10 text-rose-400 border-rose-500/30')
      }
    >
      {isDeployed ? (
        <>
          <CheckCircle2 className="w-3.5 h-3.5" /> {t('assets.deployed')}
        </>
      ) : isInStock ? (
        <>
          <Layers className="w-3.5 h-3.5" /> {t('assets.inStock')}
        </>
      ) : isUnderWarranty ? (
        <>
          <Shield className="w-3.5 h-3.5" /> {t('assets.underWarranty')}
        </>
      ) : isInRepair ? (
        <>
          <ShieldAlert className="w-3.5 h-3.5" /> {t('assets.inRepair')}
        </>
      ) : (
        <>
          <ShieldAlert className="w-3.5 h-3.5" /> {asset.status.replace('_', ' ').toUpperCase()}
        </>
      )}
    </span>
  );

  return (
    <ViewHeaderBreadcrumbs
      onBack={onBack}
      backLabel={t('common.back')}
      breadcrumbs={[
        { label: t('nav.assets'), onClick: onBack },
        {
          label: asset.manufacturer ? `${asset.manufacturer} ${asset.model_name}` : t('nav.assets'),
        },
        { label: asset.asset_tag, isCurrent: true },
      ]}
      badge={statusBadge}
      actions={
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onMount(asset)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold shadow-sm active:scale-95 transition-all cursor-pointer ${
              isDeployed
                ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border-amber-500/30'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white border-transparent'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{isDeployed ? t('details.unmountDevice') : t('details.mountDevice')}</span>
          </button>
          <button
            onClick={() => onRelocate(asset)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface text-foreground border border-border text-xs font-semibold shadow-sm active:scale-95 transition-all cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-purple-400" />
            <span>{t('details.relocateAsset')}</span>
          </button>
          <button
            onClick={onOpenWarranty}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-xs font-semibold shadow-sm active:scale-95 transition-all cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Bảo Hành</span>
          </button>
          <button
            onClick={() => onEdit(asset)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface text-foreground border border-border text-xs font-semibold shadow-sm active:scale-95 transition-all cursor-pointer"
          >
            <Edit className="w-3.5 h-3.5 text-slate-400" />
            <span>{t('common.edit')}</span>
          </button>
          <button
            onClick={() => onDelete(asset.id, asset.asset_tag)}
            className="p-1.5 rounded-xl bg-surface-elevated hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-border text-xs shadow-sm transition-all cursor-pointer"
            title={t('common.delete')}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      }
    />
  );
};
