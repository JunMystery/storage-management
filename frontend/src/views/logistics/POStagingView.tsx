import React, { useState, useEffect } from 'react';
import { Item, Location } from '../../types';
import { api } from '../../lib/api';
import { generateTransactionCode } from '../../lib/transactionCode';
import { POSerialAllocationModal } from '../../components/logistics/POSerialAllocationModal';
import { useAppNavigation } from '../../context/NavigationContext';
import { ShoppingCart, Plus, Trash2, CheckCircle2, RefreshCw } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { ComboBox } from '../../components/common/ComboBox';

interface StagedLine {
  id: string;
  sku: string;
  name: string;
  type: 'asset' | 'consumable';
  quantity: number;
  unitCost: number;
  serials: string[];
  destinationLocationId: string;
}

export const POStagingView: React.FC = () => {
  const { t, formatCurrency } = useI18n();
  const { navigateToView } = useAppNavigation();
  const [poNumber, setPoNumber] = useState<string>('PO-2026-' + Math.floor(100 + Math.random() * 900));
  const [vendor, setVendor] = useState<string>('Dell Direct Enterprise');
  const [inboundCode] = useState<string>(() => generateTransactionCode('POIN'));
  const [stagedLines, setStagedLines] = useState<StagedLine[]>([]);
  const [itemsCatalog, setItemsCatalog] = useState<Item[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [receivingDepot, setReceivingDepot] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [activeModalLineIndex, setActiveModalLineIndex] = useState<number | null>(null);

  // New item inputs
  const [selectedSku, setSelectedSku] = useState<string>('');
  const [itemType, setItemType] = useState<'asset' | 'consumable'>('asset');
  const [itemQty, setItemQty] = useState<number>(2);
  const [unitCost] = useState<number>(5800);

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const [itemsRes, locsRes] = await Promise.all([api.listItems(), api.listLocations()]);
        setItemsCatalog(itemsRes || []);
        const locList = locsRes || [];
        setLocations(locList);
        if (locList.length > 0) {
          setReceivingDepot(locList[0].id);
        }
        if (itemsRes && itemsRes.length > 0) {
          setSelectedSku(itemsRes[0].sku);
        }
      } catch (err) {
        console.error('Failed to load PO catalog:', err);
      }
    };
    fetchCatalog();
  }, []);

  const handleAddLine = () => {
    const found = itemsCatalog.find((i) => i.sku === selectedSku);
    const name = found ? found.name : selectedSku || t('procurement.customHardwareDevice');
    const newLine: StagedLine = {
      id: Math.random().toString(36).substr(2, 9),
      sku: selectedSku || 'SKU-CUSTOM',
      name,
      type: itemType,
      quantity: Math.max(1, itemQty),
      unitCost: Math.max(0, unitCost),
      serials: itemType === 'asset' ? Array.from({ length: itemQty }, () => `SN-${Math.floor(100000 + Math.random() * 900000)}`) : [],
      destinationLocationId: receivingDepot || locations[0]?.id || '',
    };

    setStagedLines((prev) => [...prev, newLine]);
  };

  const handleRemoveLine = (idx: number) => {
    setStagedLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveSerialsForLine = (serials: string[]) => {
    if (activeModalLineIndex === null) return;
    setStagedLines((prev) => {
      const updated = [...prev];
      updated[activeModalLineIndex] = {
        ...updated[activeModalLineIndex],
        serials,
        quantity: serials.length,
      };
      return updated;
    });
    setActiveModalLineIndex(null);
  };

  const totalValue = stagedLines.reduce((acc, l) => acc + l.quantity * l.unitCost, 0);

  const handleSubmitPO = async () => {
    if (stagedLines.length === 0) return;
    setIsSubmitting(true);
    try {
      for (const line of stagedLines) {
        if (line.type === 'consumable') {
          const itemMatch = itemsCatalog.find((i) => i.sku === line.sku);
          if (itemMatch) {
            await api.intakeItemStock(
              itemMatch.id,
              line.destinationLocationId || locations[0]?.id || '',
              line.quantity,
              `PO Inbound: ${poNumber} [Code: ${inboundCode}]`,
              poNumber
            );
          }
        }
      }

      for (const line of stagedLines) {
        if (line.type === 'asset') {
          for (const sn of line.serials) {
            await api.createAsset({
              asset_tag: 'AST-' + sn.replace('SN-', ''),
              serial_number: sn,
              manufacturer: 'Generic',
              model_name: line.name,
              device_type: 'server',
              status: 'in_stock',
              location_id: line.destinationLocationId || locations[0]?.id || '',
              purchase_cost: line.unitCost,
            });
          }
        }
      }

      navigateToView('procurement');
    } catch (err) {
      console.error('Failed to submit PO reception:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-2xl p-4 shadow-md">
        <div>
          <div className="flex items-center space-x-2">
            <span className="badge-purple font-mono">{inboundCode}</span>
            <span className="text-xs text-slate-400">• {t('procurement.poStagingArea')}</span>
          </div>
          <h1 className="text-xl font-black text-foreground tracking-tight mt-1 flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-purple-400" />
            <span>{t('procurement.inboundDockReceipt')}</span>
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateToView('procurement')}
            className="px-3.5 py-2 rounded-xl bg-surface-elevated border border-border text-slate-400 hover:text-foreground text-xs font-semibold"
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={handleSubmitPO}
            disabled={isSubmitting || stagedLines.length === 0}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:pointer-events-none text-white text-xs font-bold shadow-lg shadow-emerald-900/30 active:scale-95 transition"
          >
            {isSubmitting ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>{t('procurement.finalizeInbound')}</span>
          </button>
        </div>
      </div>

      {/* PO Meta Ribbon */}
      <div className="bg-surface border border-border rounded-2xl p-4 shadow-lg grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div>
          <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">{t('procurement.poNumber')}</label>
          <input
            type="text"
            value={poNumber}
            onChange={(e) => setPoNumber(e.target.value)}
            className="w-full bg-surface-elevated border border-border focus:border-emerald-500 rounded-xl px-3 py-2 font-mono font-bold text-emerald-400 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">{t('procurement.vendorEntity')}</label>
          <input
            type="text"
            value={vendor}
            onChange={(e) => setVendor(e.target.value)}
            className="w-full bg-surface-elevated border border-border focus:border-emerald-500 rounded-xl px-3 py-2 font-semibold text-foreground focus:outline-none"
          />
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">{t('procurement.receivingDepot')}</label>
          <ComboBox
            value={receivingDepot}
            onChange={(val) => setReceivingDepot(val)}
            placeholder={t('procurement.receivingDepot')}
            options={locations.map((loc) => ({
              value: loc.id,
              label: `${loc.name} (${loc.location_type})`,
            }))}
          />
        </div>
      </div>

      {/* Staging Line Item Creator */}
      <div className="bg-surface border border-border rounded-2xl p-4 shadow-lg space-y-3">
        <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">{t('procurement.receiveItem')}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
          <div className="sm:col-span-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('inventory.sku')}</label>
            <input
              type="text"
              value={selectedSku}
              onChange={(e) => setSelectedSku(e.target.value)}
              placeholder="e.g. DELL-R750 or CAT6A-BLU"
              className="input-control"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('transactions.type')}</label>
            <ComboBox
              value={itemType}
              onChange={(val) => setItemType(val as 'asset' | 'consumable')}
              searchable={false}
              size="sm"
              options={[
                { value: 'asset', label: t('nav.assets') },
                { value: 'consumable', label: t('nav.inventory') },
              ]}
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('transactions.quantity')}</label>
            <input
              type="number"
              value={itemQty}
              min={1}
              onChange={(e) => setItemQty(Number(e.target.value))}
              className="input-control-mono"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleAddLine}
              className="w-full py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold shadow-sm active:scale-95 transition flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>{t('common.create')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Staged Items List */}
      <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xl">
        <div className="p-3.5 border-b border-border/80 flex items-center justify-between">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">{t('procurement.stagedLineItems')}</h3>
          <span className="text-xs text-slate-400 font-mono">
            {t('procurement.totalStagedValue')}{' '}
            <span className="font-bold text-emerald-400">{formatCurrency(totalValue)}</span>
          </span>
        </div>

        <div className="p-4 space-y-3">
          {stagedLines.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs">{t('procurement.noLinesStaged')}</div>
          ) : (
            stagedLines.map((line, idx) => (
              <div key={line.id} className="p-3.5 bg-surface-elevated/60 border border-border rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="badge-purple">
                      {t('procurement.lineIndex', { index: idx + 1 })}
                    </span>
                    <span className="font-bold text-foreground">{line.name}</span>
                    <span className="font-mono text-slate-400">({line.sku})</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {line.type === 'asset' && (
                      <button
                        onClick={() => setActiveModalLineIndex(idx)}
                        className="text-xs text-emerald-400 hover:underline font-semibold"
                      >
                        {t('procurement.editSerialUnits', { count: line.serials.length })}
                      </button>
                    )}
                    <button onClick={() => handleRemoveLine(idx)} className="text-slate-400 hover:text-rose-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {line.type === 'asset' && line.serials.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {line.serials.map((s, sIdx) => (
                      <span key={sIdx} className="px-2 py-0.5 rounded bg-surface border border-border font-mono text-[10px] text-emerald-400">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* S/N Allocation Modal */}
      {activeModalLineIndex !== null && (
        <POSerialAllocationModal
          isOpen={true}
          onClose={() => setActiveModalLineIndex(null)}
          skuName={stagedLines[activeModalLineIndex]?.name || 'Device'}
          expectedUnits={stagedLines[activeModalLineIndex]?.quantity || 1}
          initialSerials={stagedLines[activeModalLineIndex]?.serials}
          onSaveSerials={handleSaveSerialsForLine}
        />
      )}
    </div>
  );
};
