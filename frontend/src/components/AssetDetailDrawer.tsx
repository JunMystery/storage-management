import React, { useState } from 'react';
import { Asset } from '../types';
import { ItemThumbnail } from './common/ItemThumbnail';
import { Modal } from './common/Modal';
import { JsonAttributeGrid } from './common/JsonAttributeGrid';
import { X, Globe, Cpu, History, Activity, Edit2, Trash2, Layers, ArrowRightLeft, MoveVertical } from 'lucide-react';

interface AssetDetailDrawerProps {
  asset: Asset | null;
  onClose: () => void;
  onUnmount?: (assetId: string) => void;
  onMount?: (asset: Asset) => void;
  onRelocate?: (asset: Asset) => void;
  onShift?: (asset: Asset) => void;
  onEdit?: (asset: Asset) => void;
  onDelete?: (assetId: string) => void;
}

export const AssetDetailDrawer: React.FC<AssetDetailDrawerProps> = ({
  asset,
  onClose,
  onUnmount,
  onMount,
  onRelocate,
  onShift,
  onEdit,
  onDelete,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'network' | 'specs' | 'history'>('overview');

  if (!asset) return null;

  return (
    <Modal isOpen={Boolean(asset)} onClose={onClose} maxWidth="2xl" hideHeader contentClassName="p-0 flex flex-col flex-1 min-h-0 overflow-hidden">
      <div className="bg-surface w-full h-full flex flex-col">
        {/* Header */}
      <div className="p-5 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ItemThumbnail imageUrl={asset.image_url} alt={asset.asset_tag} deviceType={asset.device_type} size="md" />
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-white text-lg">{asset.asset_tag}</h3>
              <span className="text-xs uppercase font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                {asset.status}
              </span>
            </div>
            <span className="text-xs text-slate-400">{asset.manufacturer} {asset.model_name}</span>
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border text-xs font-semibold bg-surface-elevated/40">
        {[
          { id: 'overview', label: 'Overview', icon: Activity },
          { id: 'network', label: 'Network/IPMI', icon: Globe },
          { id: 'specs', label: 'Specs', icon: Cpu },
          { id: 'history', label: 'Ledger', icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-3 px-2 flex items-center justify-center space-x-1.5 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-emerald-500 text-emerald-400 bg-surface-elevated'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 text-sm">
        {activeTab === 'overview' && (
          <div className="space-y-3">
            <div className="bg-surface-elevated p-3 rounded-lg border border-border">
              <span className="text-xs text-slate-400 block">Serial Number</span>
              <span className="font-mono text-white font-semibold">{asset.serial_number}</span>
            </div>
            <div className="bg-surface-elevated p-3 rounded-lg border border-border">
              <span className="text-xs text-slate-400 block">Form Factor & Position</span>
              <span className="text-white font-medium">
                {asset.form_factor_u}U | {asset.rack_unit_start ? `Mounted at U${asset.rack_unit_start}` : 'Unmounted / On Shelf'} ({asset.rack_face} face)
              </span>
            </div>
            <div className="bg-surface-elevated p-3 rounded-lg border border-border">
              <span className="text-xs text-slate-400 block">Condition Rating</span>
              <span className="text-white capitalize">{asset.condition}</span>
            </div>
          </div>
        )}

        {activeTab === 'network' && (
          <div className="space-y-3">
            <div className="bg-surface-elevated p-3 rounded-lg border border-border">
              <span className="text-xs text-slate-400 block">Production Primary IP</span>
              <span className="font-mono text-white">{asset.primary_ip || '—'}</span>
            </div>
            <div className="bg-surface-elevated p-3 rounded-lg border border-border">
              <span className="text-xs text-slate-400 block">Out-of-Band IPMI / iLO / iDRAC IP</span>
              <div className="flex items-center justify-between mt-1">
                <span className="font-mono text-emerald-400">{asset.mgmt_ip || '—'}</span>
                {asset.mgmt_ip && (
                  <a
                    href={`https://${asset.mgmt_ip}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-1 rounded hover:bg-emerald-500/30"
                  >
                    Open Console
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="space-y-3">
            <div className="bg-surface-elevated p-3.5 rounded-xl border border-border">
              <span className="text-xs text-slate-400 block mb-2 font-medium">Hardware Specifications</span>
              <JsonAttributeGrid
                data={asset.specs_json || (asset.power_watts ? { power_watts: `${asset.power_watts} W` } : null)}
                emptyMessage="No hardware specifications recorded."
              />
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="text-xs text-slate-400 text-center py-6">
            Audit history queried live from immutable movement_ledger.
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-border bg-surface-elevated flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-1.5">
          {onEdit && (
            <button
              onClick={() => onEdit(asset)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-surface hover:bg-slate-700 text-slate-200 border border-border transition-all"
            >
              <Edit2 className="w-3 h-3 text-sky-400" /> Edit
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(asset.id)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-all"
            >
              <Trash2 className="w-3 h-3" /> Delete
            </button>
          )}
        </div>

        <div className="flex items-center space-x-1.5">
          {onMount && (
            <button
              onClick={() => onMount(asset)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 transition-all"
            >
              <Layers className="w-3 h-3" /> Mount to Rack
            </button>
          )}
          {onRelocate && (
            <button
              onClick={() => onRelocate(asset)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-600/20 hover:bg-sky-600/30 text-sky-300 border border-sky-500/40 transition-all"
            >
              <ArrowRightLeft className="w-3 h-3" /> Move
            </button>
          )}
          {asset.status === 'deployed' && asset.rack_unit_start !== undefined && onShift && (
            <button
              onClick={() => onShift(asset)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 transition-all"
            >
              <MoveVertical className="w-3 h-3" /> Shift U
            </button>
          )}
          {asset.status === 'deployed' && onUnmount && (
            <button
              onClick={() => onUnmount(asset.id)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 transition-all"
            >
              Unmount
            </button>
          )}
          <button
            onClick={onClose}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-surface text-slate-300 border border-border hover:text-white transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </Modal>
);
};
