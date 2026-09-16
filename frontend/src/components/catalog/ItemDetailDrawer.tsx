import React, { useState, useEffect } from 'react';
import { Item, Asset, MovementLedgerEntry } from '../../types';
import { request } from '../../lib/api';
import { useI18n } from '../../i18n/useI18n';
import { Modal } from '../common/Modal';
import { JsonAttributeGrid } from '../common/JsonAttributeGrid';
import { X, Server, Package, Edit3, Cpu, MapPin, History, Sliders, ChevronRight } from 'lucide-react';

interface ItemDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  item: Item | null;
  onEdit?: (item: Item) => void;
}

export const ItemDetailDrawer: React.FC<ItemDetailDrawerProps> = ({
  isOpen,
  onClose,
  item,
  onEdit,
}) => {
  const { t, formatDateTime } = useI18n();
  const [activeTab, setActiveTab] = useState<'overview' | 'hardware' | 'balances' | 'movements'>('overview');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [movements, setMovements] = useState<MovementLedgerEntry[]>([]);
  const [balances, setBalances] = useState<Array<{ location_name: string; on_hand: number; reserved: number }>>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    if (!item || !isOpen) return;
    setActiveTab('overview');
    setLoadingDetails(true);

    const fetches = [
      item.is_serialized
        ? request<Asset[]>('/api/v1/assets').then((res) => setAssets((res || []).filter((a) => a.item_id === item.id || (item.model_name && a.model_name === item.model_name)))).catch(() => setAssets([]))
        : (setAssets([]), Promise.resolve()),
      request<MovementLedgerEntry[]>('/api/v1/ledger?limit=30')
        .then((res) => setMovements((res || []).filter((m) => m.item_id === item.id || m.item_sku === item.sku)))
        .catch(() => setMovements([])),
      request<any>(`/api/v1/items/${item.id}`)
        .then((res) => setBalances(res?.balances || [{ location_name: 'Main Storage Depot', on_hand: item.total_on_hand, reserved: item.total_reserved }]))
        .catch(() => setBalances([{ location_name: 'Main Storage Depot', on_hand: item.total_on_hand, reserved: item.total_reserved }])),
    ];

    Promise.all(fetches).finally(() => setLoadingDetails(false));
  }, [item, isOpen]);

  if (!isOpen || !item) return null;

  let parsedCustomAttributes: Record<string, any> = {};
  try {
    if (item.custom_attributes_json) parsedCustomAttributes = JSON.parse(item.custom_attributes_json);
  } catch {
    parsedCustomAttributes = {};
  }

  let parsedSpecs: Record<string, any> | string | null = null;
  try {
    if (item.specs_template) {
      const s = item.specs_template.trim();
      parsedSpecs = (s.startsWith('{') || s.startsWith('[')) ? JSON.parse(s) : s;
    }
  } catch {
    parsedSpecs = item.specs_template || null;
  }

  const existingKeys = new Set(Object.keys(parsedCustomAttributes).map((k) => k.trim().toLowerCase()));
  const hasUniqueSpecs = Boolean(
    parsedSpecs && (typeof parsedSpecs === 'string' || Object.keys(parsedSpecs).some((k) => !existingKeys.has(k.trim().toLowerCase())))
  );

  const categoryPathNodes = (item.category_path || item.category || '').split('>').map((s) => s.trim());

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="4xl" hideHeader contentClassName="p-0 flex flex-col flex-1 min-h-0 overflow-hidden">
      <div className="bg-surface w-full h-full flex flex-col">
        {/* Drawer Header with Taxonomy Breadcrumb */}
        <div className="p-4 border-b border-border bg-surface-elevated/40 space-y-2.5">
          <div className="flex items-center justify-between">
            {/* Breadcrumb Hierarchy */}
            <div className="flex items-center gap-1.5 text-xs text-slate-400 overflow-hidden font-medium">
              {categoryPathNodes.map((node, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <ChevronRight className="w-3 h-3 text-slate-600 shrink-0" />}
                  <span className={i === categoryPathNodes.length - 1 ? 'text-foreground font-semibold truncate' : 'truncate'}>
                    {node}
                  </span>
                </React.Fragment>
              ))}
            </div>
            <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                item.is_serialized ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30' : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
              }`}>
                {item.is_serialized ? <Server className="w-5 h-5" /> : <Package className="w-5 h-5" />}
              </div>
              <div className="truncate">
                <h2 className="text-sm font-bold text-foreground truncate">{item.name}</h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[11px] font-mono font-semibold text-emerald-400">{item.sku}</span>
                  <span className="text-[10px] text-slate-500">•</span>
                  <span className="text-[10px] text-slate-400">{item.manufacturer || 'Generic'}</span>
                </div>
              </div>
            </div>

            {onEdit && (
              <button
                onClick={() => {
                  onClose();
                  onEdit(item);
                }}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-surface-elevated hover:bg-slate-700/60 text-slate-200 rounded-lg border border-border transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{t('catalog.editItem')}</span>
              </button>
            )}
          </div>

          {/* Tab Headers */}
          <div className="flex gap-1 pt-1 border-t border-border/60 text-xs">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-colors ${
                activeTab === 'overview' ? 'bg-emerald-500/15 text-emerald-400 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>{t('categories.tabOverview')}</span>
            </button>
            {item.is_serialized && (
              <button
                onClick={() => setActiveTab('hardware')}
                className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-colors ${
                  activeTab === 'hardware' ? 'bg-emerald-500/15 text-emerald-400 font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Server className="w-3.5 h-3.5" />
                <span>{t('categories.tabHardwareInstances')} ({assets.length})</span>
              </button>
            )}
            <button
              onClick={() => setActiveTab('balances')}
              className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-colors ${
                activeTab === 'balances' ? 'bg-emerald-500/15 text-emerald-400 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{t('categories.tabBalances')}</span>
            </button>
            <button
              onClick={() => setActiveTab('movements')}
              className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-colors ${
                activeTab === 'movements' ? 'bg-emerald-500/15 text-emerald-400 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>{t('categories.tabMovements')}</span>
            </button>
          </div>
        </div>

        {/* Tab Body */}
        <div className="p-4 overflow-y-auto flex-1 text-xs space-y-4">
          {loadingDetails && (
            <div className="flex items-center justify-center py-4">
              <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="bg-surface-elevated p-2.5 rounded-xl border border-border">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">{t('inventory.onHand')}</span>
                  <span className="text-base font-bold font-mono text-emerald-400 mt-0.5 block">{item.total_on_hand}</span>
                </div>
                <div className="bg-surface-elevated p-2.5 rounded-xl border border-border">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">{t('catalog.tableType')}</span>
                  <span className="text-xs font-semibold text-foreground mt-1 block">
                    {item.is_serialized ? t('catalog.typeModel') : t('catalog.typePart')}
                  </span>
                </div>
                <div className="bg-surface-elevated p-2.5 rounded-xl border border-border">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">{t('inventory.unitOfMeasure')}</span>
                  <span className="text-xs font-semibold text-foreground mt-1 block">{item.unit_of_measure}</span>
                </div>
              </div>

              {/* Dynamic Custom Attributes Card Grid */}
              <div className="bg-surface-elevated/40 p-3.5 rounded-xl border border-border space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-teal-400">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>{t('categories.attributeSchema')}</span>
                </div>
                {Object.keys(parsedCustomAttributes).length === 0 ? (
                  <p className="text-[11px] text-slate-500 italic">{t('common.none')}</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(parsedCustomAttributes).map(([k, v]) => (
                      <div key={k} className="p-2 bg-surface rounded-lg border border-border/80">
                        <span className="text-[10px] text-slate-400 font-mono block uppercase">{k}</span>
                        <span className="text-xs font-semibold text-foreground mt-0.5 block">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {hasUniqueSpecs && (
                <div className="bg-surface-elevated/40 p-3.5 rounded-xl border border-border space-y-2">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">{t('catalog.tableSpecs')}</span>
                  <JsonAttributeGrid data={item.specs_template} excludeKeys={Object.keys(parsedCustomAttributes)} />
                </div>
              )}
            </div>
          )}

          {activeTab === 'hardware' && (
            <div className="space-y-2">
              {assets.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">{t('categories.noHardwareFound')}</div>
              ) : (
                assets.map((asset) => (
                  <div key={asset.id} className="p-2.5 bg-surface-elevated/60 rounded-xl border border-border flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-emerald-400">{asset.asset_tag}</span>
                        <span className="text-slate-500 font-mono text-[11px]">{asset.serial_number}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 mt-0.5 block">{asset.location_id || t('locations.unassigned')}</span>
                    </div>
                    <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700 uppercase">
                      {asset.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'balances' && (
            <div className="space-y-2">
              {balances.map((b, idx) => (
                <div key={idx} className="p-2.5 bg-surface-elevated/60 rounded-xl border border-border flex items-center justify-between">
                  <span className="font-medium text-slate-200">{b.location_name}</span>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-emerald-400 font-bold">{b.on_hand} {item.unit_of_measure}</span>
                    {b.reserved > 0 && <span className="text-amber-400 text-[11px]">({b.reserved} reserved)</span>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'movements' && (
            <div className="space-y-2">
              {movements.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">{t('categories.noMovementsFound')}</div>
              ) : (
                movements.map((m) => (
                  <div key={m.id} className="p-2 bg-surface-elevated/50 rounded-lg border border-border text-[11px] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground uppercase">{m.movement_type}</span>
                      <span className="text-slate-500 font-mono">{formatDateTime(m.timestamp)}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-400">
                      <span>{m.source_name_path || 'External'} → {m.dest_name_path || 'External'}</span>
                      <span className="font-mono font-bold text-emerald-400">{m.quantity > 0 ? `+${m.quantity}` : m.quantity}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
