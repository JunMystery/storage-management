import React, { useState } from 'react';
import { Box, Cpu, Hash, MapPin } from 'lucide-react';
import { Location } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { POStagingInlineSerialPanel } from './POStagingInlineSerialPanel';

export const SYSTEM_STAGING_LOCATION_ID = 'loc-system-staging';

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
  stagingLocation?: Location | null;
  currency?: string;
  onUpdateQuantity: (index: number, qty: number) => void;
  onOpenSerialModal: (index: number) => void;
  onUpdateLineSerials?: (index: number, serials: string[]) => void;
}

export const POStagingTable: React.FC<POStagingTableProps> = ({
  lines,
  currency = 'USD',
  onUpdateQuantity,
  onOpenSerialModal,
  onUpdateLineSerials,
}) => {
  const { t, formatCurrency } = useI18n();
  const [expandedInlineIndex, setExpandedInlineIndex] = useState<number | null>(null);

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
              <th className="p-3 min-w-[180px]">{t('procurement.poStagingArea')}</th>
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
                <React.Fragment key={line.orderItemId}>
                  <tr className={`hover:bg-slate-800/30 transition-colors ${hasMissingConfig ? 'bg-amber-500/5' : ''}`}>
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
                    <td className="p-3 min-w-[180px]">
                      <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-sans" title={t('procurement.virtualStagingBufferDesc')}>
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate font-semibold">{t('procurement.virtualStagingBuffer')}</span>
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      {line.isSerialized ? (
                        <button
                          type="button"
                          onClick={() => onOpenSerialModal(idx)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-sans font-semibold transition-colors cursor-pointer ${
                            isSerialConfigured
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                              : 'bg-amber-500/20 text-amber-400 border border-amber-500/40 hover:bg-amber-500/30'
                          }`}
                        >
                          <Hash className="w-3 h-3" />
                          <span>{line.serials.length}/{line.receivingQty} {t('procurement.unitSlot')}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setExpandedInlineIndex(expandedInlineIndex === idx ? null : idx)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-sans font-semibold transition-colors cursor-pointer ${
                            line.serials.length > 0
                              ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                              : 'bg-surface-elevated hover:bg-surface border border-border text-slate-300'
                          }`}
                        >
                          <Hash className="w-3 h-3" />
                          <span>
                            {line.serials.length > 0
                              ? `${line.serials.length}/${line.receivingQty} SN`
                              : 'Nhập SN (Tùy chọn)'}
                          </span>
                        </button>
                      )}
                    </td>
                    <td className="p-3 text-right font-bold text-foreground">
                      {formatCurrency(line.receivingQty * line.unitPrice, currency)}
                    </td>
                  </tr>

                  {/* Inline Collapsible Scan Panel for Consumables / Software */}
                  {!line.isSerialized && expandedInlineIndex === idx && (
                    <tr className="bg-slate-900/40">
                      <td colSpan={8} className="p-3 pt-0">
                        <POStagingInlineSerialPanel
                          receivingQty={line.receivingQty}
                          serials={line.serials}
                          onUpdateSerials={(newSerials) => {
                            if (onUpdateLineSerials) {
                              onUpdateLineSerials(idx, newSerials);
                            }
                          }}
                          sku={line.sku}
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
