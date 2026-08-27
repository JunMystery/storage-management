import React, { useState, useEffect } from 'react';
import { PackagePlus, X, Check, Layers } from 'lucide-react';
import { Item, Location } from '../../types';
import { api } from '../../lib/api';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { formatStockQty, formatSpoolBreakdown } from '../../lib/formatUom';
import { useI18n } from '../../i18n/useI18n';

interface IntakeConsumableModalProps {
  initialItem?: Item | null;
  itemsList: Item[];
  locationsList: Location[];
  onClose: () => void;
  onSuccess: () => void;
}

export const IntakeConsumableModal: React.FC<IntakeConsumableModalProps> = ({
  initialItem,
  itemsList,
  locationsList,
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const [selectedItemId, setSelectedItemId] = useState<string>(initialItem?.id || itemsList[0]?.id || '');
  const [locationId, setLocationId] = useState<string>(locationsList[0]?.id || '');
  const [inputMode, setInputMode] = useState<'unit' | 'package'>('unit');
  const [quantity, setQuantity] = useState<number>(10);
  const [packageQty, setPackageQty] = useState<number>(1);
  const [reason, setReason] = useState<string>('Stock replenishment intake');
  const [poNumber, setPoNumber] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const selectedItem = itemsList.find((i) => i.id === selectedItemId) || initialItem;
  const hasPackaging = !!(selectedItem?.package_unit && selectedItem?.package_size && selectedItem.package_size > 0);

  useEffect(() => {
    if (hasPackaging && selectedItem?.package_size) {
      if (inputMode === 'package') {
        setQuantity(packageQty * selectedItem.package_size);
      }
    }
  }, [inputMode, packageQty, selectedItem, hasPackaging]);

  const itemOptions: ComboBoxOption[] = itemsList.map((i) => {
    const breakdown = formatSpoolBreakdown(i.total_on_hand, i);
    return {
      value: i.id,
      label: `${i.sku} - ${i.name}`,
      sublabel: `${formatStockQty(i.total_on_hand)} ${i.unit_of_measure} on hand${breakdown ? ` (${breakdown})` : ''}`,
    };
  });

  const locationOptions: ComboBoxOption[] = locationsList.map((l) => ({
    value: l.id,
    label: l.name,
    sublabel: l.location_type,
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalQty = inputMode === 'package' && hasPackaging && selectedItem?.package_size
      ? packageQty * selectedItem.package_size
      : quantity;

    if (!selectedItemId || !locationId || finalQty <= 0) {
      setError('Please provide valid item, target location, and positive quantity.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await api.intakeItemStock(
        selectedItemId,
        locationId,
        finalQty,
        reason,
        poNumber
      );
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to intake stock');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface border border-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <PackagePlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">
                {t('modules.inventory.intakeStock')}
              </h2>
              <p className="text-xs text-slate-400">
                Receive consumable stock, bulk cable spools, or PO deliveries
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-foreground hover:bg-surface-elevated transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {t('modules.inventory.itemName')} / SKU
            </label>
            <ComboBox
              options={itemOptions}
              value={selectedItemId}
              onChange={setSelectedItemId}
              placeholder="Select part or consumable..."
              className="w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t('modules.inventory.targetLocation')}
              </label>
              <ComboBox
                options={locationOptions}
                value={locationId}
                onChange={setLocationId}
                placeholder="Target storage bin..."
                className="w-full"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  {inputMode === 'package' && hasPackaging
                    ? `Quantity (${selectedItem?.package_unit}s)`
                    : `Quantity (${selectedItem?.unit_of_measure || 'units'})`}
                </label>
                {hasPackaging && (
                  <button
                    type="button"
                    onClick={() => setInputMode(inputMode === 'unit' ? 'package' : 'unit')}
                    className="text-[10px] text-emerald-400 hover:underline flex items-center gap-0.5"
                  >
                    <Layers className="w-3 h-3" />
                    <span>Switch to {inputMode === 'unit' ? selectedItem?.package_unit : selectedItem?.unit_of_measure}</span>
                  </button>
                )}
              </div>

              {inputMode === 'package' && hasPackaging ? (
                <div>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={packageQty}
                    onChange={(e) => setPackageQty(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full bg-surface-elevated border border-border rounded-xl px-3.5 py-2 text-xs text-foreground font-mono focus:outline-none focus:border-emerald-500 transition"
                  />
                  <div className="text-[10px] text-emerald-400 mt-1">
                    = {packageQty * (selectedItem?.package_size || 0)} {selectedItem?.unit_of_measure} total
                  </div>
                </div>
              ) : (
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(0.01, parseFloat(e.target.value) || 0.01))}
                  className="w-full bg-surface-elevated border border-border rounded-xl px-3.5 py-2 text-xs text-foreground font-mono focus:outline-none focus:border-emerald-500 transition"
                />
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              PO Number / Supplier Reference (Optional)
            </label>
            <input
              type="text"
              value={poNumber}
              onChange={(e) => setPoNumber(e.target.value)}
              placeholder="e.g. PO-2026-0801"
              className="w-full bg-surface-elevated border border-border rounded-xl px-3.5 py-2 text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {t('modules.inventory.reason')}
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Inbound shipment arrival"
              className="w-full bg-surface-elevated border border-border rounded-xl px-3.5 py-2 text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
              required
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-surface-elevated hover:bg-surface text-foreground border border-border text-xs font-semibold transition"
            >
              {t('core.common.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-900/20 transition disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{isSubmitting ? 'Receiving...' : t('modules.inventory.intakeStock')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
