import React, { useState } from 'react';
import { Asset } from '../../types';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { MetricStatCard } from '../../components/common/MetricStatCard';
import { DetailFieldGrid, DetailFieldItem } from '../../components/common/DetailFieldGrid';
import { AssetMovementHistory } from './AssetMovementHistory';
import {
  Server,
  Edit,
  Layers,
  Trash2,
  MapPin,
  ShieldAlert,
  CheckCircle2,
  Zap,
  Globe,
  Cpu,
  History,
  Tag,
  Barcode,
  Factory,
  ExternalLink,
  Calendar,
  Network,
  Radio,
  SlidersHorizontal,
} from 'lucide-react';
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
  const [activeTab, setActiveTab] = useState<'specs' | 'network' | 'history'>('specs');

  const isDeployed = asset.status === 'deployed';
  const isInStock = asset.status === 'in_stock';
  const isInRepair = asset.status === 'in_repair';
  const isWarrantyExpired = Boolean(asset.warranty_expiry && new Date(asset.warranty_expiry) < new Date());

  const statusBadge = (
    <span
      className={'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border shadow-sm transition-all ' + (
        isDeployed
          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-emerald-950/20'
          : isInStock
          ? 'bg-purple-500/10 text-purple-400 border-purple-500/30 shadow-purple-950/20'
          : isInRepair
          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-amber-950/20'
          : 'bg-rose-500/10 text-rose-400 border-rose-500/30 shadow-rose-950/20'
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
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold shadow-sm active:scale-95 transition-all cursor-pointer ${
                asset.rack_unit_start
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20'
                  : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
              }`}
              title={asset.rack_unit_start ? t('details.unmountDevice') : t('details.mountDevice')}
            >
              <MapPin className="w-4 h-4" />
              <span>{asset.rack_unit_start ? t('details.unmountDevice') : t('details.mountDevice')}</span>
            </button>
            <button
              onClick={() => onRelocate(asset)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-semibold shadow-sm active:scale-95 transition-all cursor-pointer"
              title={t('details.relocateAsset')}
            >
              <Layers className="w-4 h-4 text-purple-400" />
              <span>{t('details.relocateAsset')}</span>
            </button>
            <button
              onClick={() => onEdit(asset)}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-950/40 active:scale-95 transition-all cursor-pointer"
            >
              <Edit className="w-4 h-4" />
              <span>{t('common.edit')}</span>
            </button>
            <button
              onClick={() => onDelete(asset.id, asset.asset_tag)}
              className="p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 active:scale-90 transition-all cursor-pointer"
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
          icon={<Server className="w-4 h-4 text-emerald-400" />}
          subtext={asset.model_name || 'Standard Unit'}
        />
        <MetricStatCard
          label={t('assets.formFactor')}
          value={`${asset.form_factor_u || 1}U`}
          variant="sky"
          icon={<Layers className="w-4 h-4 text-sky-400" />}
          subtext={
            asset.rack_unit_start
              ? t('details.rackLocationBadge', {
                  rack: asset.location_id || 'Rack',
                  start: asset.rack_unit_start,
                  end: (asset.rack_unit_start || 1) + (asset.form_factor_u || 1) - 1,
                })
              : t('details.unmountedNotice')
          }
        />
        <MetricStatCard
          label={t('details.powerWatts')}
          value={asset.power_watts || 0}
          unit={t('details.wattsUnit')}
          variant="amber"
          icon={<Zap className="w-4 h-4 text-amber-400" />}
          subtext={t('details.nominalPower')}
        />
        <MetricStatCard
          label={t('assets.warrantyExpiry')}
          value={asset.warranty_expiry ? formatDate(asset.warranty_expiry) : t('details.warrantyValid')}
          variant={isWarrantyExpired ? 'rose' : 'slate'}
          icon={<ShieldAlert className={`w-4 h-4 ${isWarrantyExpired ? 'text-rose-400' : 'text-slate-400'}`} />}
          subtext={t('details.oemCoverage')}
        />
      </div>

      {/* Navigation Tab Bar */}
      <div className="flex border-b border-border text-xs font-semibold bg-surface-elevated/30 rounded-xl p-1 gap-1">
        {[
          { id: 'specs', label: t('details.tabSpecs'), icon: Cpu },
          { id: 'network', label: t('details.tabNetwork'), icon: Globe },
          { id: 'history', label: t('details.tabAuditTrail'), icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-2 px-3 flex items-center justify-center space-x-2 rounded-lg transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-emerald-500 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-surface-elevated'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Hardware Specifications */}
      {activeTab === 'specs' && (
        <div className="bg-surface border border-border rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-2.5">
            <div className="flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-foreground">{t('details.hardwareProfile')}</h2>
            </div>
            <span className="text-xs text-emerald-400 font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
              ID: {asset.id}
            </span>
          </div>

          <DetailFieldGrid columns={3}>
            <DetailFieldItem label={t('assets.assetTag')} value={asset.asset_tag} icon={<Tag className="w-3.5 h-3.5" />} isMono copyable />
            <DetailFieldItem label={t('assets.serialNumber')} value={asset.serial_number || t('common.na')} icon={<Barcode className="w-3.5 h-3.5" />} isMono copyable />
            <DetailFieldItem label={t('assets.manufacturer')} value={asset.manufacturer || 'Generic'} icon={<Factory className="w-3.5 h-3.5" />} />
            <DetailFieldItem label={t('assets.model')} value={asset.model_name || 'Standard Model'} icon={<Server className="w-3.5 h-3.5" />} copyable />
            <DetailFieldItem label={t('assets.deviceType')} value={asset.device_type || 'Server'} icon={<Radio className="w-3.5 h-3.5" />} />
            <DetailFieldItem label={t('modules.assets.category')} value={asset.category_path || t('common.na')} icon={<Network className="w-3.5 h-3.5" />} />
            <DetailFieldItem label={t('assets.formFactor')} value={t('details.rackUnitsLabel', { count: asset.form_factor_u || 1 })} icon={<Layers className="w-3.5 h-3.5" />} />
            <DetailFieldItem label={t('assets.placement')} value={asset.location_id || 'Unassigned Depot / Warehouse'} icon={<MapPin className="w-3.5 h-3.5" />} isMono />
            <DetailFieldItem label={t('details.coordinates')} value={asset.rack_unit_start ? `U${asset.rack_unit_start}` : t('details.unmountedNotice')} icon={<SlidersHorizontal className="w-3.5 h-3.5" />} isMono />
            <DetailFieldItem label={t('transactions.timestamp')} value={asset.created_at ? formatDate(asset.created_at) : t('common.na')} icon={<Calendar className="w-3.5 h-3.5" />} />
          </DetailFieldGrid>

          {asset.notes && (
            <div className="pt-2 border-t border-border">
              <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block mb-1">{t('common.notes')}</span>
              <p className="text-xs text-foreground bg-surface-elevated/60 p-3 rounded-xl border border-border/80 font-mono leading-relaxed">{asset.notes}</p>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Network & Out-of-band IPMI */}
      {activeTab === 'network' && (
        <div className="bg-surface border border-border rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-2.5">
            <div className="flex items-center space-x-2">
              <Globe className="w-4 h-4 text-sky-400" />
              <h2 className="text-sm font-semibold text-foreground">{t('details.networkProfile')}</h2>
            </div>
          </div>

          <DetailFieldGrid columns={2}>
            <DetailFieldItem label={t('details.primaryIp')} value={asset.primary_ip || t('common.unconfigured')} icon={<Globe className="w-3.5 h-3.5" />} isMono copyable />
            <DetailFieldItem label={t('details.primaryMac')} value={asset.primary_mac || t('common.unconfigured')} icon={<Network className="w-3.5 h-3.5" />} isMono copyable />
            <DetailFieldItem
              label={t('details.managementIp')}
              value={
                <div className="flex items-center justify-between w-full">
                  <span>{asset.mgmt_ip || t('common.unconfigured')}</span>
                  {asset.mgmt_ip && (
                    <a
                      href={`https://${asset.mgmt_ip}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-emerald-400 hover:underline px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20"
                      title={t('details.openConsole')}
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Console</span>
                    </a>
                  )}
                </div>
              }
              icon={<Server className="w-3.5 h-3.5" />}
              isMono
              copyable={Boolean(asset.mgmt_ip)}
            />
            <DetailFieldItem label={t('details.managementMac')} value={asset.mgmt_mac || t('common.unconfigured')} icon={<Network className="w-3.5 h-3.5" />} isMono copyable />
          </DetailFieldGrid>
        </div>
      )}

      {/* Tab 3: Movement Audit Trail */}
      {activeTab === 'history' && (
        <AssetMovementHistory assetId={asset.id} assetTag={asset.asset_tag} />
      )}
    </div>
  );
};
