import React, { useState } from 'react';
import { Location } from '../../types';
import { Layers, Boxes, Trash2, ArrowRightLeft, Hash } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { ComboBox } from '../common/ComboBox';
import { TableSkeleton } from '../common/TableSkeleton';
import { TableEmptyState } from '../common/TableEmptyState';
import { ConsumableSerialPicker } from '../inventory/ConsumableSerialPicker';

export interface TransferRow {
  id: string;
  entityId?: string;
  type: 'asset' | 'consumable';
  identifier: string;
  name: string;
  originLocation: string;
  originLocationId?: string;
  availableStock: number;
  unit: string;
  selected: boolean;
  transferQty: number;
  destinationLocationId: string;
  serial_numbers?: string[];
}

interface DispatchTransferTableProps {
  items: TransferRow[];
  locations: Location[];
  isLoading: boolean;
  onToggleSelect: (id: string) => void;
  onSelectAll: (select: boolean) => void;
  onApplyBulkDestination: (destId: string) => void;
  onUpdateDestination: (id: string, locId: string) => void;
  onUpdateQty: (id: string, qty: number) => void;
  onUpdateSerials?: (id: string, serials: string[]) => void;
  onRemoveRow: (id: string) => void;
}

export const DispatchTransferTable: React.FC<DispatchTransferTableProps> = ({
  items,
  locations,
  isLoading,
  onToggleSelect,
  onSelectAll,
  onApplyBulkDestination,
  onUpdateDestination,
  onUpdateQty,
  onUpdateSerials,
  onRemoveRow,
}) => {
  const { t } = useI18n();
  const [bulkDestId, setBulkDestId] = useState<string>('');
  const [expandedSerialRowId, setExpandedSerialRowId] = useState<string | null>(null);

  const allSelected = items.length > 0 && items.every((i) => i.selected);

  const handleApplyBulk = (val: string) => {
    setBulkDestId(val);
    if (val) {
      onApplyBulkDestination(val);
    }
  };

  return (
    <div className="table-container shadow-xl">
      <div className="p-3.5 border-b border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-elevated/20">
        <div>
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
            <span>{t('transactions.relocation')}</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {items.length}
            </span>
          </h3>
          <span className="text-[11px] text-slate-400">{t('transactions.relocationSubtitle')}</span>
        </div>

        {/* Bulk Destination Application Action */}
        <div className="flex items-center gap-2">
          <div className="w-56">
            <ComboBox
              size="sm"
              value={bulkDestId}
              onChange={handleApplyBulk}
              placeholder={t('transactions.applyDestinationToAll')}
              options={locations.map((loc) => ({
                value: loc.id,
                label: `${loc.name} (${loc.location_type || 'Facility'})`,
              }))}
              allowClear
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="table-head-row">
            <tr>
              <th className="table-head-cell w-10 text-center">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => onSelectAll(e.target.checked)}
                  title={t('common.selectAll')}
                  className="w-4 h-4 rounded text-emerald-500 bg-surface border-border cursor-pointer"
                />
              </th>
              <th className="table-head-cell">{t('transactions.type')}</th>
              <th className="table-head-cell">{t('assets.assetTag')}</th>
              <th className="table-head-cell">{t('common.name')}</th>
              <th className="table-head-cell">{t('transactions.origin')}</th>
              <th className="table-head-cell">{t('transactions.quantity')}</th>
              <th className="table-head-cell">{t('transactions.destination')}</th>
              <th className="table-head-cell w-10 text-center">{t('common.delete')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60 text-foreground">
            {isLoading ? (
              <TableSkeleton columns={8} rows={5} />
            ) : items.length === 0 ? (
              <TableEmptyState
                colSpan={8}
                title={t('transactions.noTransactions')}
                description={t('common.noData')}
                icon={<ArrowRightLeft className="w-8 h-8 text-emerald-400/80" />}
              />
            ) : (
              items.map((row, idx) => (
                <React.Fragment key={row.id}>
                  <tr
                    className={`table-row-hover animate-row-enter transition-colors ${row.selected ? 'bg-emerald-500/10' : ''}`}
                    style={{ animationDelay: `${Math.min(idx * 35, 350)}ms` }}
                  >
                    <td className="py-3 px-3 text-center">
                      <input
                        type="checkbox"
                        checked={row.selected}
                        onChange={() => onToggleSelect(row.id)}
                        className="w-4 h-4 rounded text-emerald-500 bg-surface border-border cursor-pointer"
                      />
                    </td>
                    <td className="py-3 px-3">
                      {row.type === 'asset' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/15 text-sky-400 border border-sky-500/25 flex items-center gap-1 w-fit">
                          <Layers className="w-3 h-3" /> {t('nav.assets')}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/25 flex items-center gap-1 w-fit">
                          <Boxes className="w-3 h-3" /> {t('nav.inventory')}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-emerald-400">{row.identifier}</td>
                    <td className="py-3 px-4 font-medium">{row.name}</td>
                    <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">{row.originLocation}</td>
                    <td className="py-3 px-3">
                      {row.type === 'asset' ? (
                        <span className="font-mono text-xs text-slate-400 font-bold">1 unit</span>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            value={row.transferQty}
                            min={1}
                            max={row.availableStock}
                            onChange={(e) => onUpdateQty(row.id, Number(e.target.value))}
                            className="w-16 bg-surface border border-border focus:border-emerald-500 rounded px-2 py-1 text-xs font-mono font-bold text-foreground"
                          />
                          <button
                            type="button"
                            onClick={() => setExpandedSerialRowId(expandedSerialRowId === row.id ? null : row.id)}
                            className={`px-2 py-1 rounded text-[11px] font-sans font-semibold transition cursor-pointer border flex items-center gap-1 ${
                              row.serial_numbers && row.serial_numbers.length > 0
                                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                : 'bg-surface-elevated text-slate-400 hover:text-slate-200 border-border'
                            }`}
                            title={t('transactions.selectSerialsOptional')}
                          >
                            <Hash className="w-3 h-3" />
                            <span>
                              {row.serial_numbers && row.serial_numbers.length > 0
                                ? `${row.serial_numbers.length} SN`
                                : 'SN'}
                            </span>
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 min-w-[180px]">
                      <ComboBox
                        size="sm"
                        value={row.destinationLocationId}
                        onChange={(val) => onUpdateDestination(row.id, val)}
                        placeholder={t('transactions.selectDestinationPrompt')}
                        options={locations.map((loc) => ({
                          value: loc.id,
                          label: `${loc.name} (${loc.location_type || 'Facility'})`,
                        }))}
                        allowClear
                      />
                    </td>
                    <td className="py-3 px-2 text-center">
                      <button
                        onClick={() => onRemoveRow(row.id)}
                        className="p-1 text-slate-400 hover:text-rose-400 transition"
                        title={t('common.delete')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>

                  {row.type === 'consumable' && expandedSerialRowId === row.id && (
                    <tr className="bg-slate-900/40">
                      <td colSpan={8} className="p-3 pt-0">
                        <ConsumableSerialPicker
                          itemId={row.entityId || row.id}
                          locationId={row.originLocationId}
                          transferQty={row.transferQty}
                          totalStockAtOrigin={row.availableStock}
                          selectedSerials={row.serial_numbers || []}
                          onSelectedSerialsChange={(serials) => onUpdateSerials && onUpdateSerials(row.id, serials)}
                        />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
