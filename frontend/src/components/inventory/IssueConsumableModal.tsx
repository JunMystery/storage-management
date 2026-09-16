import React, { useState } from 'react';
import { PackageMinus, Check } from 'lucide-react';
import { Item, Location } from '../../types';
import { api } from '../../lib/api';
import { Modal } from '../common/Modal';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { formatStockQty, formatSpoolBreakdown } from '../../lib/formatUom';
import { useI18n } from '../../i18n/useI18n';

interface IssueConsumableModalProps {
  initialItem?: Item | null;
  itemsList: Item[];
  locationsList: Location[];
  onClose: () => void;
  onSuccess: () => void;
}

export const IssueConsumableModal: React.FC<IssueConsumableModalProps> = ({
  initialItem,
  itemsList,
  locationsList,
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const [selectedItemId, setSelectedItemId] = useState<string>(initialItem?.id || itemsList[0]?.id || '');
  const [locationId, setLocationId] = useState<string>(locationsList[0]?.id || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [reason, setReason] = useState<string>('Work Order Issue');
  const [ticketRef, setTicketRef] = useState<string>('');
  const [assetTag, setAssetTag] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const selectedItem = itemsList.find((i) => i.id === selectedItemId) || initialItem;
  const breakdown = selectedItem ? formatSpoolBreakdown(selectedItem.total_on_hand, selectedItem) : null;

  const itemOptions: ComboBoxOption[] = itemsList.map((i) => {
    const spBreakdown = formatSpoolBreakdown(i.total_on_hand, i);
    return {
      value: i.id,
      label: `${i.sku} - ${i.name}`,
      sublabel: `${formatStockQty(i.total_on_hand)} ${i.unit_of_measure} on hand${spBreakdown ? ` (${spBreakdown})` : ''}`,
    };
  });

  const locationOptions: ComboBoxOption[] = locationsList.map((l) => ({
    value: l.id,
    label: l.name,
    sublabel: l.location_type,
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId || !locationId || quantity <= 0) {
      setError('Please provide valid item, source location, and positive quantity.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await api.issueItemStock(
        selectedItemId,
        locationId,
        quantity,
        reason,
        ticketRef,
        assetTag
      );
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to issue parts from stock');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={t('modules.inventory.issueParts')}
      subtitle="Deduct parts or cut cable lengths for work orders or maintenance"
      icon={<PackageMinus className="w-5 h-5 text-amber-400" />}
      maxWidth="lg"
    >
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
              placeholder={t('inventory.selectPartOrConsumable')}
              className="w-full"
            />
            {selectedItem && (
              <div className="mt-1 text-[11px] text-slate-400 font-mono">
                Available: <span className="text-emerald-400 font-bold">{formatStockQty(selectedItem.total_on_hand)} {selectedItem.unit_of_measure}</span>
                {breakdown && <span className="ml-1 text-amber-400">({breakdown})</span>}
              </div>
            )}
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
                placeholder={t('inventory.sourceStorageBin')}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Quantity to Deduct ({selectedItem?.unit_of_measure || 'units'})
              </label>
              <input
                type="number"
                min="0.01"
                step="any"
                max={selectedItem ? Math.max(0.01, selectedItem.total_on_hand) : 99999}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(0.01, parseFloat(e.target.value) || 0.01))}
                className="w-full bg-surface-elevated border border-border rounded-xl px-3.5 py-2 text-xs text-foreground font-mono focus:outline-none focus:border-emerald-500 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t('modules.inventory.workOrder')}
              </label>
              <input
                type="text"
                value={ticketRef}
                onChange={(e) => setTicketRef(e.target.value)}
                placeholder={t('inventory.workOrderPlaceholder')}
                className="w-full bg-surface-elevated border border-border rounded-xl px-3.5 py-2 text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t('modules.inventory.targetAsset')}
              </label>
              <input
                type="text"
                value={assetTag}
                onChange={(e) => setAssetTag(e.target.value)}
                placeholder={t('inventory.targetAssetPlaceholder')}
                className="w-full bg-surface-elevated border border-border rounded-xl px-3.5 py-2 text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {t('modules.inventory.reason')}
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t('inventory.issueReasonPlaceholder')}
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
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-lg shadow-amber-900/20 transition disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{isSubmitting ? 'Issuing...' : t('modules.inventory.issueParts')}</span>
            </button>
          </div>
        </form>
    </Modal>
  );
};
