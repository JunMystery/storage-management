import React, { useState } from 'react';
import { X, Globe, Cpu, Activity, ExternalLink, Zap } from 'lucide-react';
import { useEntityDetail } from './useEntityDetail';
import { useI18n } from '../../i18n/useI18n';
import { DialogPortal } from '../common/Modal';

export const AssetDetailModal: React.FC = () => {
  const { activeAsset, closeDetails } = useEntityDetail();
  const { t, formatDate } = useI18n();
  const [activeTab, setActiveTab] = useState<'overview' | 'network' | 'specs'>('overview');

  if (!activeAsset) return null;

  return (
    <DialogPortal isOpen={Boolean(activeAsset)} onClose={closeDetails}>
      <div className="bg-surface border border-border rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-modal-pop">
        {/* Header */}
        <div className="p-5 border-b border-border flex items-center justify-between bg-surface-elevated/40">
          <div>
            <div className="flex items-center space-x-2.5">
              <span className="font-mono font-bold text-white text-lg">{activeAsset.asset_tag}</span>
              <span className="text-[11px] uppercase font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                {activeAsset.status}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {activeAsset.manufacturer} {activeAsset.model_name}
            </p>
          </div>
          <button
            onClick={closeDetails}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-border text-xs font-semibold bg-surface-elevated/20">
          {[
            { id: 'overview', label: t('details.tabOverview'), icon: Activity },
            { id: 'network', label: t('details.tabNetwork'), icon: Globe },
            { id: 'specs', label: t('details.tabSpecs'), icon: Cpu },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 py-3 px-3 flex items-center justify-center space-x-2 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-emerald-500 text-emerald-400 bg-surface-elevated/60'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-surface-elevated p-3 rounded-xl border border-border">
                <span className="text-slate-400 block mb-1">{t('assets.serialNumber')}</span>
                <span className="font-mono text-white font-semibold text-sm">{activeAsset.serial_number || '—'}</span>
              </div>
              <div className="bg-surface-elevated p-3 rounded-xl border border-border">
                <span className="text-slate-400 block mb-1">{t('assets.barcode')}</span>
                <span className="font-mono text-slate-200">{activeAsset.barcode || '—'}</span>
              </div>
              <div className="bg-surface-elevated p-3 rounded-xl border border-border">
                <span className="text-slate-400 block mb-1">{t('assets.placement')}</span>
                <span className="text-white font-medium">
                  {activeAsset.rack_unit_start ? `U${activeAsset.rack_unit_start} (${activeAsset.rack_face || 'front'})` : t('details.unmountedNotice')}
                </span>
              </div>
              <div className="bg-surface-elevated p-3 rounded-xl border border-border">
                <span className="text-slate-400 block mb-1">{t('assets.formFactor')}</span>
                <span className="text-white font-medium">{activeAsset.form_factor_u || 1}U ({activeAsset.device_type})</span>
              </div>
              <div className="bg-surface-elevated p-3 rounded-xl border border-border">
                <span className="text-slate-400 block mb-1">{t('assets.condition')}</span>
                <span className="text-emerald-400 font-semibold capitalize">{activeAsset.condition || 'Good'}</span>
              </div>
              <div className="bg-surface-elevated p-3 rounded-xl border border-border">
                <span className="text-slate-400 block mb-1">{t('assets.warrantyExpiry')}</span>
                <span className="text-slate-200 font-mono">{formatDate(activeAsset.warranty_expiry)}</span>
              </div>
              {activeAsset.notes && (
                <div className="col-span-2 bg-surface-elevated p-3 rounded-xl border border-border">
                  <span className="text-slate-400 block mb-1">{t('common.notes')}</span>
                  <p className="text-slate-300">{activeAsset.notes}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'network' && (
            <div className="space-y-4">
              <div className="bg-surface-elevated p-4 rounded-xl border border-border space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{t('details.primaryIp')}</span>
                  <span className="font-mono text-white font-semibold">{activeAsset.primary_ip || '—'}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border/50">
                  <span className="text-slate-400">{t('details.primaryMac')}</span>
                  <span className="font-mono text-slate-300">{activeAsset.primary_mac || '—'}</span>
                </div>
              </div>

              <div className="bg-surface-elevated p-4 rounded-xl border border-border space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{t('details.managementIp')}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-emerald-400 font-bold">{activeAsset.mgmt_ip || '—'}</span>
                    {activeAsset.mgmt_ip && (
                      <a
                        href={`https://${activeAsset.mgmt_ip}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1 text-emerald-400 hover:bg-emerald-500/20 rounded"
                        title={t('details.openConsole')}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border/50">
                  <span className="text-slate-400">{t('details.managementMac')}</span>
                  <span className="font-mono text-slate-300">{activeAsset.mgmt_mac || '—'}</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="space-y-4">
              <div className="bg-surface-elevated p-4 rounded-xl border border-border flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-300">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>{t('details.powerWatts')}</span>
                </div>
                <span className="font-mono text-amber-400 font-bold text-sm">
                  {activeAsset.power_watts ? `${activeAsset.power_watts} W` : '—'}
                </span>
              </div>
              <div className="bg-surface-elevated p-4 rounded-xl border border-border">
                <span className="text-slate-400 block mb-2">{t('details.specifications')}</span>
                <p className="text-slate-300 font-mono text-[11px] leading-relaxed bg-[#0b1120] p-3 rounded-lg border border-border/50">
                  {activeAsset.specs_json || JSON.stringify(activeAsset, null, 2)}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-surface-elevated/40 flex justify-end">
          <button
            onClick={closeDetails}
            className="px-4 py-2 bg-surface-elevated hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-border transition-colors"
          >
            {t('details.close')}
          </button>
        </div>
      </div>
    </DialogPortal>
  );
};
