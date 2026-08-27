import React from 'react';
import { Location } from '../../types';
import { Layers, Boxes, Trash2 } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

export interface TransferRow {
  id: string;
  type: 'asset' | 'consumable';
  identifier: string;
  name: string;
  originLocation: string;
  availableStock: number;
  unit: string;
  selected: boolean;
  transferQty: number;
  destinationLocationId: string;
}

interface DispatchTransferTableProps {
  items: TransferRow[];
  locations: Location[];
  isLoading: boolean;
  onToggleSelect: (id: string) => void;
  onUpdateDestination: (id: string, locId: string) => void;
  onUpdateQty: (id: string, qty: number) => void;
  onRemoveRow: (id: string) => void;
}

export const DispatchTransferTable: React.FC<DispatchTransferTableProps> = ({
  items,
  locations,
  isLoading,
  onToggleSelect,
  onUpdateDestination,
  onUpdateQty,
  onRemoveRow,
}) => {
  const { t } = useI18n();
  return (
    <div className="table-container">
      <div className="p-3.5 border-b border-border/80 flex items-center justify-between">
        <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
          {t('transactions.relocation')} ({items.length})
        </h3>
        <span className="text-xs text-slate-400 font-mono">{t('transactions.subtitle')}</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="table-head-row">
            <tr>
              <th className="table-head-cell w-10 text-center">{t('common.status')}</th>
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
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400">{t('common.loading')}</td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400">
                  {t('transactions.noTransactions')}
                </td>
              </tr>
            ) : (
              items.map((row) => (
                <tr
                  key={row.id}
                  className={`transition-colors ${row.selected ? 'bg-emerald-500/10' : 'hover:bg-surface-elevated/50'}`}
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
                      <input
                        type="number"
                        value={row.transferQty}
                        min={1}
                        max={row.availableStock}
                        onChange={(e) => onUpdateQty(row.id, Number(e.target.value))}
                        className="w-20 bg-surface border border-border focus:border-emerald-500 rounded px-2 py-1 text-xs font-mono font-bold text-foreground"
                      />
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={row.destinationLocationId}
                      onChange={(e) => onUpdateDestination(row.id, e.target.value)}
                      className="w-full bg-surface border border-border focus:border-emerald-500 rounded-lg px-2.5 py-1 text-xs text-foreground"
                    >
                      <option value="">{t('transactions.destination')}...</option>
                      {locations.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.name} ({loc.location_type || 'Facility'})
                        </option>
                      ))}
                    </select>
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
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
