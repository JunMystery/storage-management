import React from 'react';
import { Package, ChevronDown, ChevronRight, MapPin, Inbox, Server } from 'lucide-react';
import { Location } from '../../../types';
import { useI18n } from '../../../i18n/useI18n';
import { ComboBox } from '../../common/ComboBox';
import { StagedRow, StagedSkuGroup } from './StagingIntakeTypes';
import { StagingSerialAccordion } from './StagingSerialAccordion';

interface StagingInventoryTableProps {
  rows: StagedRow[];
  locations: Location[];
  expandedSkuIds: Set<string>;
  onToggleExpand: (skuId: string) => void;
  onUpdateSkuDest: (skuId: string, destId: string) => void;
  onUpdateSerialDest: (skuId: string, assetId: string, destId: string) => void;
  onUpdateConsumableQty: (id: string, qty: number) => void;
  onUpdateConsumableDest: (id: string, destId: string) => void;
}

export const StagingInventoryTable: React.FC<StagingInventoryTableProps> = ({
  rows,
  locations,
  expandedSkuIds,
  onToggleExpand,
  onUpdateSkuDest,
  onUpdateSerialDest,
  onUpdateConsumableQty,
  onUpdateConsumableDest,
}) => {
  const { t } = useI18n();

  if (rows.length === 0) {
    return (
      <div className="p-12 text-center bg-surface border border-border/80 border-dashed rounded-2xl">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-3">
          <Inbox className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-bold text-foreground">{t('procurement.noStagedItemsFound')}</h3>
        <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">{t('procurement.noStagedItemsDesc')}</p>
      </div>
    );
  }

  return (
    <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-border/70 bg-surface-elevated/40 text-slate-400 uppercase text-[10px] font-bold tracking-wider">
              <th className="px-4 py-3 w-8">#</th>
              <th className="px-4 py-3">{t('procurement.itemSku')}</th>
              <th className="px-4 py-3">{t('procurement.stagingSourceArea')}</th>
              <th className="px-4 py-3 text-right">{t('procurement.stagedQtyAvailable')}</th>
              <th className="px-4 py-3">{t('procurement.destinationLocation')}</th>
              <th className="px-4 py-3 text-center">{t('procurement.serialsCountBadge')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {rows.map((row, idx) => {
              const isExpanded = expandedSkuIds.has(row.id);
              const isSerialized = row.isSerialized;
              const hasMixedDests = isSerialized && (row as StagedSkuGroup).serials.some(
                (s) => s.destLocationId !== (row as StagedSkuGroup).destLocationId
              );

              return (
                <React.Fragment key={row.id}>
                  <tr className="hover:bg-surface-elevated/40 transition-colors">
                    <td className="px-4 py-3 font-mono text-slate-500 text-[11px]">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {isSerialized ? (
                          <Server className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Package className="w-4 h-4 text-blue-400 shrink-0" />
                        )}
                        <div>
                          <div className="font-mono font-bold text-foreground">{row.sku}</div>
                          <div className="text-[11px] text-slate-400 truncate max-w-xs">{row.name}</div>
                          <span className="text-[10px] text-slate-500">{row.category}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      <div className="flex items-center gap-1.5 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{row.sourceLocationName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold">
                      {isSerialized ? (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400">
                          {row.totalUnits} {t('procurement.skusUnit')}
                        </span>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          <input
                            type="number"
                            min={1}
                            max={row.stagedQty}
                            value={row.transferQty}
                            onChange={(e) => onUpdateConsumableQty(row.id, parseInt(e.target.value, 10) || 1)}
                            className="w-16 px-1.5 py-0.5 text-right font-mono text-xs rounded border border-border bg-surface-elevated text-foreground"
                          />
                          <span className="text-slate-400">/ {row.stagedQty} {row.unitOfMeasure}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="min-w-[190px]">
                        <ComboBox
                          size="sm"
                          value={row.destLocationId}
                          onChange={(val) => {
                            if (isSerialized) {
                              onUpdateSkuDest(row.id, val);
                            } else {
                              onUpdateConsumableDest(row.id, val);
                            }
                          }}
                          options={locations.map((loc) => ({
                            value: loc.id,
                            label: loc.name_path || loc.name,
                            sublabel: loc.code ? `Code: ${loc.code}` : undefined,
                          }))}
                          placeholder={t('procurement.targetLocationPlaceholder')}
                          allowClear
                          className={`w-full ${!row.destLocationId ? '[&>button]:border-amber-500/40 [&>button]:bg-amber-500/5' : ''}`}
                        />
                        {hasMixedDests && (
                          <div className="text-[10px] text-amber-400 mt-0.5">
                            * {t('procurement.batchDestinationHelp')}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {isSerialized ? (
                        <button
                          type="button"
                          onClick={() => onToggleExpand(row.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-surface-elevated hover:bg-surface border border-border text-slate-300 hover:text-foreground transition-colors"
                        >
                          <span>{row.serials.length} {t('procurement.serialsCountBadge')}</span>
                          {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                        </button>
                      ) : (
                        <span className="text-slate-500 text-[11px]">—</span>
                      )}
                    </td>
                  </tr>

                  {/* Serial Numbers Accordion Drawer */}
                  {isSerialized && isExpanded && (
                    <tr>
                      <td colSpan={6} className="p-0">
                        <StagingSerialAccordion
                          serials={row.serials}
                          locations={locations}
                          onUpdateSerialDest={(assetId, destId) => onUpdateSerialDest(row.id, assetId, destId)}
                        />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
