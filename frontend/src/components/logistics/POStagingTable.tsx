import React from 'react';
import { Box, Cpu, Hash } from 'lucide-react';
import { Location } from '../../types';
import { useI18n } from '../../i18n/useI18n';

export interface StagedLineItem {
  orderItemId: string;
  itemId: string;
  sku: string;
  name: string;
  isSerialized: boolean;
  orderedQty: number;
  fulfilledQty: number;
  receivingQty: number;
  targetLocationId: string;
  serials: string[];
  unitPrice: number;
}

interface POStagingTableProps {
  lines: StagedLineItem[];
  locations: Location[];
  onUpdateQuantity: (index: number, qty: number) => void;
  onUpdateLocation: (index: number, locationId: string) => void;
  onOpenSerialModal: (index: number) => void;
}

export const POStagingTable: React.FC<POStagingTableProps> = ({
  lines,
  locations,
  onUpdateQuantity,
  onUpdateLocation,
  onOpenSerialModal,
}) => {
  const { t, formatCurrency } = useI18n();

  if (lines.length === 0) {
    return (
      <div className="p-8 text-center text-slate-500 bg-surface border border-border rounded-xl">
        {t('procurement.noLineItems')}
      </div>
    );
  }

  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-md">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-surface-elevated/80 border-b border-border text-slate-400 font-semibold">
              <th className="p-3">#</th>
              <th className="p-3">{t('procurement.itemSku')} / {t('procurement.itemDesc')}</th>
              <th className="p-3 text-center">{t('procurement.orderedQty')}</th>
              <th className="p-3 text-center">{t('procurement.remainingQty')}</th>
              <th className="p-3 text-center w-28">{t('procurement.receivingQty')}</th>
              <th className="p-3 min-w-[180px]">{t('procurement.targetLocation')}</th>
              <th className="p-3 text-center">{t('procurement.serialNumbersInput')}</th>
              <th className="p-3 text-right">{t('procurement.subtotal')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 font-mono">
            {lines.map((line, idx) => {
              const pending = line.orderedQty - line.fulfilledQty;
              const isSerialConfigured = line.serials.length === line.receivingQty;
              const hasMissingConfig = !line.targetLocationId || (line.isSerialized && !isSerialConfigured);

              return (
                <tr key={line.orderItemId} className={`hover:bg-slate-800/30 transition-colors ${hasMissingConfig ? 'bg-amber-500/5' : ''}`}>
                  <td className="p-3 text-slate-500">{idx + 1}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      {line.isSerialized ? (
                        <Cpu className="w-4 h-4 text-sky-400 shrink-0" />
                      ) : (
                        <Box className="w-4 h-4 text-amber-400 shrink-0" />
                      )}
                      <div>
                        <div className="font-bold text-foreground">{line.sku}</div>
                        <div className="text-[11px] text-slate-400 font-sans truncate max-w-xs">{line.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-center text-slate-400">{line.orderedQty}</td>
                  <td className="p-3 text-center font-bold text-slate-300">{pending}</td>
                  <td className="p-3 text-center">
                    <input
                      type="number"
                      min={0}
                      max={pending}
                      value={line.receivingQty}
                      onChange={(e) => onUpdateQuantity(idx, parseInt(e.target.value, 10) || 0)}
                      className="input-field text-center py-1 px-2 text-xs w-20 rounded font-mono font-bold bg-background border border-border"
                    />
                  </td>
                  <td className="p-3">
                    <select
                      value={line.targetLocationId}
                      onChange={(e) => onUpdateLocation(idx, e.target.value)}
                      className="input-field text-xs py-1 px-2 rounded w-full bg-background border border-border font-sans"
                    >
                      <option value="">{t('procurement.targetLocation')}...</option>
                      {locations.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.name_path || loc.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3 text-center">
                    {line.isSerialized ? (
                      <button
                        onClick={() => onOpenSerialModal(idx)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-sans font-semibold transition-colors ${
                          isSerialConfigured
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/40 hover:bg-amber-500/30'
                        }`}
                      >
                        <Hash className="w-3 h-3" />
                        <span>{line.serials.length}/{line.receivingQty} {t('procurement.unitSlot')}</span>
                      </button>
                    ) : (
                      <span className="text-slate-500 text-[11px] font-sans">N/A (Bulk)</span>
                    )}
                  </td>
                  <td className="p-3 text-right font-semibold text-foreground">
                    {formatCurrency(line.receivingQty * line.unitPrice)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
