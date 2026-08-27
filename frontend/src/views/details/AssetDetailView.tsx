import React from 'react';
import { Asset } from '../../types';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { MetricStatCard } from '../../components/common/MetricStatCard';
import { DetailFieldGrid, DetailFieldItem } from '../../components/common/DetailFieldGrid';
import { Server, Edit, Layers, Trash2, MapPin, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface AssetDetailViewProps {
  asset: Asset;
  onBack: () => void;
  onEdit: (asset: Asset) => void;
  onMount: (asset: Asset) => void;
  onRelocate: (asset: Asset) => void;
  onDelete: (id: string, tag: string) => void;
}

export const AssetDetailView: React.FC<AssetDetailViewProps> = ({
  asset,
  onBack,
  onEdit,
  onMount,
  onRelocate,
  onDelete,
}) => {
  const { t, formatDate } = useI18n();
  const isDeployed = asset.status === 'deployed';
  const isInStock = asset.status === 'in_stock';
  const isInRepair = asset.status === 'in_repair';

  const statusBadge = (
    <span
      className={'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ' + (
        isDeployed
          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
          : isInStock
          ? 'bg-purple-500/10 text-purple-400 border-purple-500/30'
          : isInRepair
          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
          : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
      )}
    >
      {isDeployed ? (
        <>
          <CheckCircle2 className="w-3.5 h-3.5" /> {t('assets.deployed')}
        </>
      ) : isInStock ? (
        <>
          <Layers className="w-3.5 h-3.5" /> {t('assets.inStock')}
        </>
      ) : (
        <>
          <ShieldAlert className="w-3.5 h-3.5" /> {asset.status.replace('_', ' ').toUpperCase()}
        </>
      )}
    </span>
  );

  return (
    <div className="space-y-4 animate-view-fade">
      <ViewHeaderBreadcrumbs
        onBack={onBack}
        backLabel={t('common.back')}
        breadcrumbs={[
          { label: t('nav.assets'), onClick: onBack },
          { label: asset.manufacturer ? `${asset.manufacturer} ${asset.model_name}` : t('nav.assets') },
          { label: asset.asset_tag, isCurrent: true },
        ]}
        badge={statusBadge}
        actions={
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onMount(asset)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface text-slate-200 border border-border text-xs font-semibold shadow-sm active:scale-95 transition-all"
            >
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>{asset.rack_unit_start ? t('locations.relocate') : t('locations.mountDevice')}</span>
            </button>
            <button
              onClick={() => onRelocate(asset)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface text-slate-200 border border-border text-xs font-semibold shadow-sm active:scale-95 transition-all"
            >
              <Layers className="w-4 h-4 text-purple-400" />
              <span>{t('locations.relocate')}</span>
            </button>
            <button
              onClick={() => onEdit(asset)}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md active:scale-95 transition-all"
            >
              <Edit className="w-4 h-4" />
              <span>{t('common.edit')}</span>
            </button>
            <button
              onClick={() => onDelete(asset.id, asset.asset_tag)}
              className="p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 active:scale-90 transition-all"
              title={t('common.delete')}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricStatCard
          label={t('assets.deviceType')}
          value={asset.device_type ? asset.device_type.toUpperCase() : 'SERVER'}
          variant="emerald"
          subtext={asset.model_name || 'Standard Unit'}
        />
        <MetricStatCard
          label={t('assets.formFactor')}
          value={`${asset.form_factor_u || 1}U`}
          variant="sky"
          subtext={asset.rack_unit_start ? `Slot: U${asset.rack_unit_start} - U${(asset.rack_unit_start || 1) + (asset.form_factor_u || 1) - 1}` : 'Unmounted'}
        />
        <MetricStatCard
          label={t('details.powerWatts')}
          value={asset.power_watts || 0}
          unit="Watts"
          variant="amber"
          subtext="Nominal power profile"
        />
        <MetricStatCard
          label={t('assets.warrantyExpiry')}
          value={asset.warranty_expiry ? formatDate(asset.warranty_expiry) : 'Active'}
          variant={asset.warranty_expiry && new Date(asset.warranty_expiry) < new Date() ? 'rose' : 'slate'}
          subtext="OEM hardware coverage"
        />
      </div>

      {/* Primary Hardware Profile */}
      <div className="bg-surface border border-border rounded-xl p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-2.5">
          <div className="flex items-center space-x-2">
            <Server className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-foreground">{t('details.specifications')}</h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">ID: {asset.id}</span>
        </div>

        <DetailFieldGrid columns={3}>
          <DetailFieldItem label={t('assets.assetTag')} value={asset.asset_tag} isMono copyable />
          <DetailFieldItem label={t('assets.serialNumber')} value={asset.serial_number || t('common.na')} isMono copyable />
          <DetailFieldItem label={t('assets.manufacturer')} value={asset.manufacturer || 'Generic'} />
          <DetailFieldItem label={t('assets.model')} value={asset.model_name || 'Standard Model'} copyable />
          <DetailFieldItem label={t('assets.deviceType')} value={asset.device_type || 'Server'} />
          <DetailFieldItem label={t('assets.formFactor')} value={`${asset.form_factor_u || 1} Rack Units (U)`} />
          <DetailFieldItem label={t('assets.placement')} value={asset.location_id || 'Unassigned Depot / Warehouse'} isMono />
          <DetailFieldItem label={t('details.coordinates')} value={asset.rack_unit_start ? `U${asset.rack_unit_start}` : 'Not Rack Mounted'} isMono />
          <DetailFieldItem label={t('assets.ipAddress')} value={asset.primary_ip || 'Unconfigured'} isMono copyable />
          <DetailFieldItem label={t('assets.macAddress')} value={asset.primary_mac || 'Unconfigured'} isMono copyable />
          <DetailFieldItem label="Out-of-Band (BMC/IPMI)" value={asset.mgmt_ip || 'Unconfigured'} isMono copyable />
          <DetailFieldItem label={t('transactions.timestamp')} value={asset.created_at ? formatDate(asset.created_at) : t('common.na')} />
        </DetailFieldGrid>

        {asset.notes && (
          <div className="pt-2 border-t border-border">
            <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block mb-1">{t('common.notes')}</span>
            <p className="text-xs text-foreground bg-surface-elevated/60 p-3 rounded-lg border border-border">{asset.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
};
