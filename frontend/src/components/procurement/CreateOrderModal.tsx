import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ShoppingCart, X, Plus, Trash2 } from 'lucide-react';
import { Item } from '../../types';
import { api } from '../../lib/api';
import { useI18n } from '../../i18n/useI18n';
import { ComboBox } from '../common/ComboBox';

interface CreateOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface OrderLineDraft {
  itemId: string;
  quantity: number;
  unitPrice: number;
}

export const CreateOrderModal: React.FC<CreateOrderModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { t, formatCurrency } = useI18n();
  const [itemsCatalog, setItemsCatalog] = useState<Item[]>([]);
  const [orderNumber, setOrderNumber] = useState<string>(() => `PO-${Date.now().toString().slice(-6)}`);
  const [vendor, setVendor] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [lines, setLines] = useState<OrderLineDraft[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    api.listItems().then((res) => {
      const list = res || [];
      setItemsCatalog(list);
      if (list.length > 0 && lines.length === 0) {
        setLines([{ itemId: list[0].id, quantity: 5, unitPrice: 100 }]);
      }
    }).catch((err) => setError(err?.message || 'Failed to load catalog'));
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  const handleAddLine = () => {
    if (itemsCatalog.length === 0) return;
    setLines((prev) => [...prev, { itemId: itemsCatalog[0].id, quantity: 1, unitPrice: 50 }]);
  };

  const handleRemoveLine = (idx: number) => {
    setLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim()) {
      setError('Order number is required');
      return;
    }
    if (lines.length === 0) {
      setError('Please add at least one item line');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const orderItems = lines.map((l) => {
        const found = itemsCatalog.find((it) => it.id === l.itemId);
        return {
          id: '',
          order_id: '',
          item_id: l.itemId,
          item_name: found?.name || 'Item',
          item_sku: found?.sku || 'SKU',
          is_serialized: Boolean(found?.is_serialized),
          quantity_requested: l.quantity,
          quantity_fulfilled: 0,
          unit_price: l.unitPrice,
          subtotal: l.quantity * l.unitPrice,
          status: 'pending',
          created_at: new Date().toISOString(),
        };
      });

      await api.createOrder({
        order_number: orderNumber.trim(),
        order_type: 'inbound_po',
        reference_ticket: vendor.trim() || 'Vendor Supplier',
        notes: notes.trim(),
        items: orderItems as any,
      });

      onSuccess();
    } catch (err: any) {
      setError(err?.message || 'Failed to create purchase order');
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalCost = lines.reduce((acc, l) => acc + l.quantity * l.unitPrice, 0);

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-surface border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-modal-pop">
        <div className="p-4 border-b border-border flex items-center justify-between bg-surface-elevated/40">
          <div className="flex items-center space-x-2">
            <ShoppingCart className="w-5 h-5 text-emerald-400" />
            <h2 className="text-sm font-bold text-foreground">{t('procurement.createPoTitle')}</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto text-xs">
          {error && <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-400 font-semibold">{error}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 mb-1">{t('procurement.orderNumber')}</label>
              <input
                type="text"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder={t('procurement.orderNumberPlaceholder')}
                className="input-field w-full py-1.5 px-3 rounded-lg bg-background border border-border font-mono"
                required
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">{t('procurement.vendor')}</label>
              <input
                type="text"
                value={vendor}
                onChange={(e) => setVendor(e.target.value)}
                placeholder={t('procurement.vendorPlaceholder')}
                className="input-field w-full py-1.5 px-3 rounded-lg bg-background border border-border"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-slate-400 mb-1">{t('common.notes')}</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t('procurement.notesPlaceholder')}
                className="input-field w-full py-1.5 px-3 rounded-lg bg-background border border-border"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground">{t('procurement.orderLineItems')}</span>
              <button
                type="button"
                onClick={handleAddLine}
                className="flex items-center gap-1 text-[11px] px-2.5 py-1 rounded bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600/30"
              >
                <Plus className="w-3 h-3" />
                <span>{t('procurement.addItemToPo')}</span>
              </button>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {lines.map((l, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 bg-surface-elevated rounded-lg border border-border/60">
                  <ComboBox
                    value={l.itemId}
                    onChange={(newId) => {
                      setLines((prev) => prev.map((item, i) => (i === idx ? { ...item, itemId: newId } : item)));
                    }}
                    placeholder={t('procurement.selectItemPlaceholder')}
                    options={itemsCatalog.map((it) => ({
                      value: it.id,
                      label: `${it.is_serialized ? '[Device] ' : '[Part] '}${it.name} (${it.sku})`,
                    }))}
                    size="sm"
                    className="flex-1"
                  />
                  <input
                    type="number"
                    min={1}
                    value={l.quantity}
                    placeholder="1"
                    onChange={(e) => {
                      const q = parseInt(e.target.value, 10) || 1;
                      setLines((prev) => prev.map((item, i) => i === idx ? { ...item, quantity: q } : item));
                    }}
                    className="input-field py-1 px-2 text-xs rounded w-16 text-center bg-background border border-border font-mono"
                    title="Quantity"
                  />
                  <input
                    type="number"
                    min={0}
                    value={l.unitPrice}
                    placeholder="0.00"
                    onChange={(e) => {
                      const p = parseFloat(e.target.value) || 0;
                      setLines((prev) => prev.map((item, i) => i === idx ? { ...item, unitPrice: p } : item));
                    }}
                    className="input-field py-1 px-2 text-xs rounded w-20 text-right bg-background border border-border font-mono"
                    title="Unit Price"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveLine(idx)}
                    className="p-1 text-slate-400 hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between items-center pt-2 border-t border-border">
            <span className="text-slate-400">{t('procurement.totalCost')}: <span className="font-bold text-emerald-400 font-mono">{formatCurrency(totalCost)}</span></span>
            <div className="flex gap-2">
              <button type="button" onClick={onClose} className="px-3.5 py-1.5 rounded-lg bg-surface-elevated hover:bg-slate-700 text-slate-300">
                {t('common.cancel')}
              </button>
              <button type="submit" disabled={isSubmitting} className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow">
                {isSubmitting ? `${t('common.loading')}...` : t('procurement.createOrder')}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
