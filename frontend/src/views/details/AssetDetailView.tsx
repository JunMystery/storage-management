import React, { useState } from 'react';
import { Location, Asset } from '../../types';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { LocationBreadcrumbDisplay } from '../../components/common/LocationBreadcrumbDisplay';
import { PropertyRow, PropertyGroup } from '../../components/common/PropertyRow';
import { AssetMovementHistory } from './AssetMovementHistory';
import {
  Server,
  Edit,
  Layers,
  Trash2,
  MapPin,
  ShieldAlert,
  CheckCircle2,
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
  Power,
  Shield,
} from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface AssetDetailViewProps {
  asset: Asset;
  locations?: Location[];
  onBack: () => void;
  onEdit: (asset: Asset) => void;
  onMount: (asset: Asset) => void;
  onRelocate: (asset: Asset) => void;
  onDelete: (id: string, tag: string) => void;
}

export const AssetDetailView: React.FC<AssetDetailViewProps> = ({
  asset,
  locations,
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

  const tabs = [
    { id: 'specs', label: t('details.tabSpecs'), icon: Cpu },
    { id: 'network', label: t('details.tabNetwork'), icon: Globe },
    { id: 'history', label: t('details.tabAuditTrail'), icon: History },
  ];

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
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* Master-Detail Split Pane (35% Left / 65% Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 35% Column: Sticky Master Identity & Quick Facts */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-4">
          <div className="bg-surface border border-border rounded-2xl p-5 shadow-sm space-y-4">
            {/* Hero Hardware Identity */}
            <div className="flex items-start space-x-3.5">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                <Server className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  {asset.device_type}
                </span>
                <h2 className="text-base font-bold text-foreground font-mono truncate">{asset.asset_tag}</h2>
                <p className="text-xs text-slate-400 truncate mt-0.5">{asset.manufacturer} {asset.model_name}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-border/60 space-y-2.5">
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400 block">{t('assets.serialNumber')}</span>
                <span className="text-xs font-mono font-bold text-foreground">{asset.serial_number || '—'}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400 block">{t('assets.placement')}</span>
                <LocationBreadcrumbDisplay locationId={asset.location_id} locations={locations} />
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400 block">{t('details.coordinates')}</span>
                <span className="text-xs font-mono text-emerald-300">
                  {asset.rack_unit_start ? `U${asset.rack_unit_start} (${asset.rack_unit_height}U - ${asset.rack_face})` : t('details.unmountedNotice')}
                </span>
              </div>
            </div>
          </div>

          {/* Power & Warranty Mini Panel */}
          <div className="bg-surface border border-border rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <Power className="w-3.5 h-3.5 text-amber-400" /> {t('details.powerWatts')}
              </span>
              <span className="font-mono font-bold text-xs text-amber-400">{asset.power_watts || 0} W</span>
            </div>
            <div className="flex items-center justify-between border-t border-border/40 pt-2.5">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-sky-400" /> {t('details.warrantyStatus')}
              </span>
              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                isWarrantyExpired
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              }`}>
                {isWarrantyExpired ? t('details.warrantyExpired') : formatDate(asset.warranty_expiry)}
              </span>
            </div>
          </div>
        </div>

        {/* Right 65% Column: Grouped Fieldsets & Tab Navigation */}
        <div className="lg:col-span-8 space-y-4">
          {/* Navigation Tab Bar */}
          <div className="flex border-b border-border/80 text-xs font-semibold bg-surface/60 backdrop-blur-md p-1 rounded-xl gap-1">
            {tabs.map((tab) => {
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

          {/* Tab 1: Hardware Specs & Placement */}
          {activeTab === 'specs' && (
            <div className="space-y-4">
              <PropertyGroup title={t('details.hardwareProfile')} icon={<Cpu className="w-4 h-4" />}>
                <PropertyRow label={t('assets.assetTag')} value={asset.asset_tag} icon={<Tag className="w-3.5 h-3.5" />} isMono copyable />
                <PropertyRow label={t('assets.serialNumber')} value={asset.serial_number} icon={<Barcode className="w-3.5 h-3.5" />} isMono copyable />
                <PropertyRow label={t('assets.manufacturer')} value={asset.manufacturer} icon={<Factory className="w-3.5 h-3.5" />} />
                <PropertyRow label={t('assets.model')} value={asset.model_name} icon={<Server className="w-3.5 h-3.5" />} copyable />
                <PropertyRow label={t('assets.deviceType')} value={asset.device_type} icon={<Radio className="w-3.5 h-3.5" />} />
                <PropertyRow label={t('modules.assets.category')} value={asset.category_path || t('common.na')} icon={<Network className="w-3.5 h-3.5" />} />
                <PropertyRow label={t('assets.formFactor')} value={t('details.rackUnitsLabel', { count: asset.form_factor_u || 1 })} icon={<Layers className="w-3.5 h-3.5" />} />
              </PropertyGroup>

              <PropertyGroup title={t('locations.rackTitle')} icon={<MapPin className="w-4 h-4 text-emerald-400" />}>
                <PropertyRow label={t('assets.placement')} value={<LocationBreadcrumbDisplay locationId={asset.location_id} locations={locations} />} />
                <PropertyRow label={t('details.coordinates')} value={asset.rack_unit_start ? `U${asset.rack_unit_start}` : t('details.unmountedNotice')} isMono />
                <PropertyRow label={t('details.mountFace')} value={asset.rack_face || 'front'} />
                <PropertyRow label={t('transactions.timestamp')} value={formatDate(asset.created_at)} icon={<Calendar className="w-3.5 h-3.5" />} />
              </PropertyGroup>

              {asset.notes && (
                <div className="bg-surface border border-border rounded-2xl p-4 shadow-sm space-y-2">
                  <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block">{t('common.notes')}</span>
                  <p className="text-xs text-foreground bg-surface-elevated/60 p-3 rounded-xl border border-border/80 font-mono leading-relaxed">{asset.notes}</p>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Network & IPMI */}
          {activeTab === 'network' && (
            <div className="space-y-4">
              <PropertyGroup title={t('details.networkProfile')} icon={<Globe className="w-4 h-4 text-sky-400" />}>
                <PropertyRow label={t('details.primaryIp')} value={asset.primary_ip || t('common.na')} isMono copyable />
                <PropertyRow label={t('details.primaryMac')} value={asset.primary_mac || t('common.na')} isMono copyable />
                <PropertyRow label={t('details.managementIp')} value={asset.mgmt_ip || t('common.na')} isMono copyable />
                <PropertyRow label={t('details.managementMac')} value={asset.mgmt_mac || t('common.na')} isMono copyable />
              </PropertyGroup>

              {asset.mgmt_ip && (
                <div className="p-4 rounded-2xl bg-surface border border-border flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
                      <ExternalLink className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">{t('details.openConsole')}</span>
                      <span className="text-[11px] text-slate-400 font-mono">https://{asset.mgmt_ip}</span>
                    </div>
                  </div>
                  <a
                    href={`https://${asset.mgmt_ip}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-sm transition-all"
                  >
                    {t('details.openConsole')}
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Tab 3: History */}
          {activeTab === 'history' && (
            <AssetMovementHistory assetId={asset.id} assetTag={asset.asset_tag} />
          )}
        </div>
      </div>
    </div>
  );
};
