import React, { useState, useEffect } from 'react';
import { X, Package, Plus, Minus, Loader2, Layers } from 'lucide-react';
import { Item, OrderItem } from '../../../types';
import { useI18n } from '../../../i18n/useI18n';
import { POSerialBatchInput } from './POSerialBatchInput';
import { DialogPortal } from '../../../components/common/Modal';

interface POItemAddModalProps {
  isOpen: boolean;
  item: Item | null;
  currency?: string;
  onClose: () => void;
  onAdd: (itemData: Partial<OrderItem>) => Promise<void>;
}

export const POItemAddModal: React.FC<POItemAddModalProps> = ({
  isOpen,
  item,
  currency = 'USD',
  onClose,
  onAdd,
}) => {
  const { t, formatCurrency } = useI18n();
  const [quantity, setQuantity] = useState<number>(1);
  const [unitPrice, setUnitPrice] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSerialized, setIsSerialized] = useState<boolean>(false);
  const [serials, setSerials] = useState<string[]>([]);
  const [isSerialsValid, setIsSerialsValid] = useState<boolean>(true);

  useEffect(() => {
    if (item) {
      setQuantity(1);
      setUnitPrice(0);
      setIsSubmitting(false);
      setIsSerialized(Boolean(item.is_serialized));
      setSerials([]);
      setIsSerialsValid(true);
    }
  }, [item]);

  if (!isOpen || !item) return null;

  const effectiveQty = isSerialized ? serials.length : quantity;
  const isSubmitDisabled = isSubmitting || effectiveQty <= 0 || (isSerialized && !isSerialsValid);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitDisabled) return;

    try {
      setIsSubmitting(true);
      await onAdd({
        item_id: item.id,
        item_sku: item.sku,
        item_name: item.name,
        quantity_requested: effectiveQty,
        quantity_fulfilled: 0,
        unit_price: unitPrice,
        subtotal: effectiveQty * unitPrice,
        is_serialized: isSerialized,
        serial_numbers: isSerialized ? serials : undefined,
        status: 'pending',
      });
      onClose();
    } catch {
      // Error handled by caller
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DialogPortal isOpen={isOpen} onClose={onClose}>
      <div
        className="bg-surface border border-border rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-surface-elevated/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">{t('procurement.addItemToPo')}</h2>
              <div className="text-[11px] font-mono text-emerald-400">{item.sku}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 rounded-lg text-slate-400 hover:text-foreground hover:bg-surface-elevated transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="p-3 bg-surface-elevated/60 border border-border/60 rounded-xl">
            <div className="text-xs font-semibold text-foreground">{item.name}</div>
            {item.category && <div className="text-[10px] text-slate-400 mt-0.5">{item.category}</div>}
            <div className="text-[10px] font-mono text-slate-500 mt-1">
              Stock: {item.total_on_hand ?? 0} {item.unit_of_measure || 'pcs'}
            </div>
          </div>

          <div className="flex items-center justify-between p-2.5 bg-surface-elevated/50 border border-border rounded-xl">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-foreground select-none">
              <input
                type="checkbox"
                checked={isSerialized}
                onChange={(e) => {
                  const val = e.target.checked;
                  setIsSerialized(val);
                  if (!val) setQuantity(1);
                }}
                className="w-4 h-4 rounded border-border text-emerald-600 focus:ring-emerald-500 bg-surface"
              />
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                {t('procurement.isSerializedItem')}
              </span>
            </label>
          </div>

          {isSerialized && (
            <POSerialBatchInput
              itemId={item.id}
              serials={serials}
              onChange={setSerials}
              onValidChange={setIsSerialsValid}
            />
          )}

          <div className="grid grid-cols-2 gap-3">
            {/* Quantity Stepper */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                {t('procurement.orderedQty')}
              </label>
              {isSerialized ? (
                <div className="flex items-center justify-center py-2 px-3 border border-border rounded-xl bg-surface-elevated text-xs font-mono font-bold text-emerald-400">
                  {serials.length}
                </div>
              ) : (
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
              )}
            </div>

            {/* Unit Price */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                {t('procurement.unitPrice')} ({currency})
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-2 text-slate-500 text-xs font-mono">{currency === 'VND' ? '₫' : '$'}</span>
                <input
                  type="number"
                  min={0}
                  step={currency === 'VND' ? '1000' : '0.01'}
                  value={unitPrice}
                  placeholder="0"
                  onChange={(e) => setUnitPrice(parseFloat(e.target.value) || 0)}
                  className="w-full pl-6 pr-3 py-2 bg-surface-elevated border border-border rounded-xl text-xs font-mono font-bold text-foreground outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Subtotal Preview */}
          <div className="flex justify-between items-center px-3 py-2 rounded-xl bg-surface-elevated border border-border/60 text-xs">
            <span className="text-slate-400">{t('procurement.subtotal')}:</span>
            <span className="font-mono font-bold text-emerald-400">{formatCurrency(effectiveQty * unitPrice, currency)}</span>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-border/50">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-surface-elevated hover:bg-surface border border-border text-slate-400 hover:text-foreground transition-colors"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/20 transition-all active:scale-95 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{t('common.loading')}...</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('procurement.addItemToPo')}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </DialogPortal>
  );
};
