import React, { useMemo, useState } from 'react';
import { Package, Trash2, Inbox, Plus, Minus, MapPin } from 'lucide-react';
import { Location } from '../../../types';
import { PutawayStagedItem } from './putawayModel';
import { ComboBox, ComboBoxOption } from '../../common/ComboBox';
import { useI18n } from '../../../i18n/useI18n';

interface PutawayStagingTableProps {
  items: PutawayStagedItem[];
  locations: Location[];
  onUpdateQty: (rowId: string, newQty: number) => void;
  onUpdateDest: (rowId: string, destId: string) => void;
  onRemoveItem: (rowId: string) => void;
  onApplyBatchDest: (destId: string) => void;
  hasAttemptedSubmit: boolean;
}

export const PutawayStagingTable: React.FC<PutawayStagingTableProps> = ({
  items,
  locations,
  onUpdateQty,
  onUpdateDest,
  onRemoveItem,
  onApplyBatchDest,
  hasAttemptedSubmit,
}) => {
  const { t } = useI18n();
  const [batchDestId, setBatchDestId] = useState('');

  const locationOptions: ComboBoxOption[] = useMemo(() => {
    return locations.map((l) => ({
      value: l.id,
      label: l.name_path || l.name,
      sublabel: l.code ? `[${l.code}]` : undefined,
    }));
  }, [locations]);

  if (items.length === 0) {
    return (
      <div className="p-12 text-center bg-surface border border-border border-dashed rounded-2xl">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-3">
          <Inbox className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-bold text-foreground">{t('putaway.emptyDockTitle')}</h3>
        <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
          {t('putaway.emptyDockDesc')}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Batch Destination Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-surface border border-border">
        <div className="flex items-center gap-2 flex-1 max-w-xl">
          <span className="text-[11px] font-semibold text-slate-400 shrink-0">
            {t('putaway.batchTargetLabel')}
          </span>
          <div className="w-64">
            <ComboBox
              options={locationOptions}
              value={batchDestId}
              onChange={setBatchDestId}
              placeholder={t('putaway.batchChoosePlaceholder')}
              size="sm"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              if (batchDestId) onApplyBatchDest(batchDestId);
            }}
            disabled={!batchDestId}
            className="px-3 py-1.5 rounded-lg bg-surface-elevated hover:bg-surface border border-border text-[11px] font-bold text-sky-400 hover:text-sky-300 disabled:opacity-40 disabled:pointer-events-none transition-colors shrink-0"
          >
            {t('putaway.applyToAllBtn')}
          </button>
        </div>
        <div className="text-[11px] text-slate-400 font-mono">
          {t('putaway.itemsStagedCount', { count: items.length })}
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-surface-elevated/50 border-b border-border text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                <th className="px-3.5 py-3 w-10">#</th>
                <th className="px-3.5 py-3">{t('procurement.itemSku')}</th>
                <th className="px-3.5 py-3 w-32">{t('putaway.currentOriginLabel')}</th>
                <th className="px-3.5 py-3 w-28 text-center">{t('procurement.countLabel')}</th>
                <th className="px-3.5 py-3 w-72">{t('procurement.destinationLocation')}</th>
                <th className="px-3.5 py-3 w-16 text-right">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {items.map((item, idx) => {
                const isMissingDest = hasAttemptedSubmit && !item.dest_location_id;
                return (
                  <tr
                    key={item.id}
                    className={`hover:bg-surface-elevated/40 transition-colors group ${
                      isMissingDest ? 'bg-rose-500/5' : ''
                    }`}
                  >
                    <td className="px-3.5 py-3 font-mono text-slate-500 text-[11px]">{idx + 1}</td>
                    <td className="px-3.5 py-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            item.entity_type === 'asset'
                              ? 'bg-sky-500/10 text-sky-400'
                              : 'bg-purple-500/10 text-purple-400'
                          }`}
                        >
                          <Package className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-foreground truncate">{item.name}</span>
                            <span
                              className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                                item.entity_type === 'asset'
                                  ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                                  : 'bg-purple-500/15 text-purple-400 border border-purple-500/30'
                              }`}
                            >
                              {item.entity_type === 'asset' ? t('putaway.badgeAsset') : t('putaway.badgeConsumable')}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                            {item.entity_type === 'asset' ? (
                              <span>
                                {t('putaway.assetTagLabel')}: <span className="text-amber-300 font-semibold">{item.asset_tag}</span>
                                {item.serial_number ? ` • SN: ${item.serial_number}` : ''}
                              </span>
                            ) : (
                              <span>SKU: {item.sku}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-3.5 py-3">
                      <span
                        className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-mono truncate max-w-[130px]"
                        title={item.source_location_name}
                      >
                        <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                        <span className="truncate">{item.source_location_name}</span>
                      </span>
                    </td>

                    <td className="px-3.5 py-3 text-center">
                      {item.entity_type === 'consumable' ? (
                        <div className="inline-flex items-center border border-border rounded-lg bg-surface overflow-hidden shadow-sm">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, Math.max(1, item.quantity - 1))}
                            className="p-1 hover:bg-surface-elevated text-slate-400 hover:text-foreground transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => onUpdateQty(item.id, Math.max(1, parseInt(e.target.value, 10) || 1))}
                            className="w-12 text-center font-mono font-bold text-emerald-400 text-xs bg-transparent focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                            className="p-1 hover:bg-surface-elevated text-slate-400 hover:text-foreground transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded font-mono font-bold text-[11px] bg-surface-elevated border border-border text-foreground">
                          1
                        </span>
                      )}
                    </td>

                    <td className="px-3.5 py-3">
                      <div className={isMissingDest ? 'ring-1 ring-rose-500 rounded-lg' : ''}>
                        <ComboBox
                          options={locationOptions}
                          value={item.dest_location_id}
                          onChange={(destId) => onUpdateDest(item.id, destId)}
                          placeholder={t('putaway.selectDestinationPlaceholder')}
                          size="sm"
                        />
                      </div>
                    </td>

                    <td className="px-3.5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title={t('common.delete')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
