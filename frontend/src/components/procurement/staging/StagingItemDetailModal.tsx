import React, { useState, useEffect } from 'react';
import { X, Package, Plus, Minus } from 'lucide-react';
import { Item, Location } from '../../../types';
import { useI18n } from '../../../i18n/useI18n';
import { ComboBox } from '../../common/ComboBox';
import { DialogPortal } from '../../common/Modal';

export interface StagedCartItem {
  id: string;
  itemId: string;
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  targetLocationId: string;
  locationName?: string;
  serials: string[];
  notes?: string;
}

interface StagingItemDetailModalProps {
  isOpen: boolean;
  item: Item | null;
  locations: Location[];
  defaultLocationId?: string;
  onClose: () => void;
  onAdd: (line: StagedCartItem) => void;
  editingLine?: StagedCartItem | null;
}

export const StagingItemDetailModal: React.FC<StagingItemDetailModalProps> = ({
  isOpen,
  item,
  locations,
  defaultLocationId = '',
  onClose,
  onAdd,
  editingLine = null,
}) => {
  const { t } = useI18n();
  const [quantity, setQuantity] = useState<number>(1);
  const [unitPrice, setUnitPrice] = useState<number>(0);
  const [targetLocationId, setTargetLocationId] = useState<string>('');
  const [serialsText, setSerialsText] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    if (editingLine) {
      setQuantity(editingLine.quantity);
      setUnitPrice(editingLine.unitPrice);
      setTargetLocationId(editingLine.targetLocationId || defaultLocationId);
      setSerialsText(editingLine.serials.join('\n'));
      setNotes(editingLine.notes || '');
    } else if (item) {
      setQuantity(1);
      setUnitPrice(0);
      setTargetLocationId(defaultLocationId || (locations[0]?.id ?? ''));
      setSerialsText('');
      setNotes('');
    }
  }, [item, editingLine, defaultLocationId, locations]);

  if (!isOpen || (!item && !editingLine)) return null;

  const targetSku = editingLine?.sku || item?.sku || 'SKU';
  const targetName = editingLine?.name || item?.name || 'Item';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) return;

    const parsedSerials = serialsText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const selectedLoc = locations.find((l) => l.id === targetLocationId);

    const newLine: StagedCartItem = {
      id: editingLine ? editingLine.id : `staged-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      itemId: editingLine?.itemId || item?.id || '',
      sku: targetSku,
      name: targetName,
      quantity,
      unitPrice,
      targetLocationId: targetLocationId || (locations[0]?.id ?? ''),
      locationName: selectedLoc?.name || targetLocationId,
      serials: parsedSerials,
      notes: notes.trim() || undefined,
    };

    onAdd(newLine);
  };

  return (
    <DialogPortal isOpen={isOpen} onClose={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface border border-border rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-surface-elevated/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">{t('procurement.itemDetailsTitle')}</h2>
              <div className="text-[11px] font-mono text-emerald-400">{targetSku}</div>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-foreground hover:bg-surface-elevated transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="p-3 bg-surface-elevated/60 border border-border/60 rounded-xl">
            <div className="text-xs font-semibold text-foreground">{targetName}</div>
            {item?.category && <div className="text-[10px] text-slate-400 mt-0.5">{item.category}</div>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Quantity Stepper */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">{t('procurement.receivingQty')}</label>
              <div className="flex items-center border border-border rounded-xl bg-surface-elevated overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-2.5 py-2 hover:bg-surface text-slate-300 transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full text-center bg-transparent py-1.5 text-xs font-mono font-bold text-foreground outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-2.5 py-2 hover:bg-surface text-slate-300 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Unit Price */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">{t('procurement.unitPrice')}</label>
              <div className="relative">
                <span className="absolute left-2.5 top-2 text-slate-500 text-xs">$</span>
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(parseFloat(e.target.value) || 0)}
                  className="w-full pl-6 pr-3 py-2 bg-surface-elevated border border-border rounded-xl text-xs font-mono font-bold text-foreground outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Target Location */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">{t('procurement.selectStagingLocation')}</label>
            <ComboBox
              options={locations.map((loc) => ({
                value: loc.id,
                label: `${loc.name}${loc.code ? ` (${loc.code})` : ''}`,
                sublabel: loc.location_type || 'Storage',
              }))}
              value={targetLocationId}
              onChange={setTargetLocationId}
              placeholder={t('procurement.selectStagingLocation')}
            />
          </div>

          {/* Serials Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-semibold text-slate-400">{t('procurement.serialsLabel')}</label>
              <span className="text-[10px] text-slate-500 font-mono">
                {serialsText ? serialsText.split(/[\n,]+/).filter(Boolean).length : 0} {t('procurement.unitSlot')}s
              </span>
            </div>
            <textarea
              rows={2}
              value={serialsText}
              onChange={(e) => setSerialsText(e.target.value)}
              placeholder={t('procurement.enterSerialsPrompt')}
              className="w-full px-3 py-2 bg-surface-elevated border border-border rounded-xl text-xs font-mono text-foreground placeholder-slate-500 outline-none focus:border-emerald-500 resize-none"
            />
          </div>

          {/* Notes */}
          <div>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('procurement.receivingNotesPlaceholder')}
              className="w-full px-3 py-2 bg-surface-elevated border border-border rounded-xl text-xs text-foreground placeholder-slate-500 outline-none focus:border-emerald-500"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-border/50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-surface-elevated hover:bg-surface border border-border text-slate-400 hover:text-foreground transition-colors"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/20 transition-all active:scale-95"
            >
              {editingLine ? t('procurement.editItem') : t('procurement.addToList')}
            </button>
          </div>
        </form>
      </div>
    </DialogPortal>
  );
};
