import React, { useState, useEffect, useMemo } from 'react';
import { MapPin, Check, AlertCircle, Loader2 } from 'lucide-react';
import { Order, Location } from '../../types';
import { api, request } from '../../lib/api';
import { Modal } from '../common/Modal';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';
import { ReceiveHardwareSerialSection } from './ReceiveHardwareSerialSection';

export interface ReceiveItemModalProps {
  order: Order;
  selectedItemId?: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const ReceiveItemModal: React.FC<ReceiveItemModalProps> = ({
  order,
  selectedItemId: initialItemId,
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const items = useMemo(() => order?.items || [], [order]);
  const [selectedItemId, setSelectedItemId] = useState<string>(
    initialItemId || items[0]?.id || ''
  );
  const activeItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) || items[0],
    [items, selectedItemId]
  );

  const remaining = useMemo(() => {
    if (!activeItem) return 1;
    const req = activeItem.quantity_requested || 1;
    const ful = activeItem.quantity_fulfilled || 0;
    return Math.max(req - ful, 1);
  }, [activeItem]);

  const [receiveQty, setReceiveQty] = useState<number>(remaining);
  const [targetLocId, setTargetLocId] = useState<string>('');
  const [locations, setLocations] = useState<Location[]>([]);
  const [snInput, setSnInput] = useState<string>('');
  const [tagPrefix, setTagPrefix] = useState<string>('AST-');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (activeItem) {
      const rem = Math.max((activeItem.quantity_requested || 1) - (activeItem.quantity_fulfilled || 0), 1);
      setReceiveQty(rem);
    }
  }, [activeItem]);

  useEffect(() => {
    request<Location[]>('/api/v1/locations/tree')
      .then((res) => {
        const list = res || [];
        setLocations(list);
        if (list.length > 0 && !targetLocId) {
          const staging = list.find((l) => l.name.toLowerCase().includes('staging') || l.location_type === 'room');
          setTargetLocId(staging?.id || list[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const parsedSerials = useMemo(() => {
    return snInput
      .split(/[\n,\s]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  }, [snInput]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeItem) return;
    setErrorMsg('');

    if (activeItem.is_serialized) {
      if (parsedSerials.length === 0) {
        setErrorMsg(t('procurement.pasteMultipleSns') || 'Please enter serial numbers for serialized items.');
        return;
      }
      if (parsedSerials.length !== receiveQty) {
        setErrorMsg(`Serial count (${parsedSerials.length}) does not match quantity to receive (${receiveQty}).`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const assetsData = activeItem.is_serialized
        ? parsedSerials.map((sn) => ({
            serial_number: sn,
            asset_tag: `${tagPrefix}${sn.replace(/^SN-?/i, '')}`,
            barcode: sn,
          }))
        : undefined;

      await api.receiveOrderItem(
        order.id,
        activeItem.id,
        receiveQty,
        targetLocId,
        assetsData
      );
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || t('procurement.receiveError') || 'Failed to receive item.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const itemOptions: ComboBoxOption[] = items.map((it) => ({
    value: it.id,
    label: `${it.is_serialized ? '[Model] ' : '[Part] '} ${it.item_name || it.item_sku || 'Item'}`,
    sublabel: `SKU: ${it.item_sku || 'N/A'} • Fulfilled: ${it.quantity_fulfilled || 0}/${it.quantity_requested || 0}`,
  }));

  const locOptions: ComboBoxOption[] = locations.map((l) => ({
    value: l.id,
    label: `${l.name} [${l.location_type}]`,
    sublabel: l.name_path || undefined,
  }));

  const footer = (
    <div className="flex items-center justify-between w-full">
      <span className="text-xs text-slate-400">
        {activeItem?.is_serialized ? (
          <span>
            Hardware Serials: <strong className="text-foreground font-mono">{parsedSerials.length}</strong> / {receiveQty}
          </span>
        ) : (
          <span>Receiving {receiveQty} consumable unit(s)</span>
        )}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onClose}
          className="px-3.5 py-1.5 bg-surface-elevated hover:bg-surface text-foreground border border-border rounded-xl text-xs font-semibold transition"
        >
          {t('common.cancel')}
        </button>
        <button
          type="button"
          onClick={() => handleSubmit()}
          disabled={isSubmitting || (activeItem?.is_serialized && parsedSerials.length !== receiveQty)}
          className="flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-lg transition active:scale-95"
        >
          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          <span>{isSubmitting ? 'Receiving...' : t('procurement.receiveItem')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={`${t('procurement.receiveInventoryTitle')} #${order.order_number}`}
      subtitle={t('procurement.receiveInventorySubtitle')}
      icon={<MapPin className="w-5 h-5 text-emerald-400" />}
      maxWidth="lg"
      footer={footer}
    >
      <div className="space-y-3.5 text-xs">
        {errorMsg && (
          <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1 text-[10px] tracking-wider">
            {t('procurement.orderLineItems')}
          </label>
          {items.length > 1 ? (
            <ComboBox
              options={itemOptions}
              value={selectedItemId}
              onChange={(val) => setSelectedItemId(val)}
              placeholder={t('procurement.selectLineItem')}
            />
          ) : (
            <div className="p-2.5 bg-surface-elevated rounded-xl border border-border flex items-center justify-between">
              <span className="font-semibold text-foreground">
                {activeItem?.is_serialized ? '[Model] ' : '[Part] '} {activeItem?.item_name || activeItem?.item_sku || 'Item'}
              </span>
              <span className="font-mono text-xs text-slate-400">
                {activeItem?.quantity_fulfilled || 0} / {activeItem?.quantity_requested || 0} fulfilled
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-slate-400 uppercase mb-1 text-[10px] tracking-wider">
              {t('procurement.qtyReceived')} (Remaining: {remaining})
            </label>
            <input
              type="number"
              min={1}
              max={remaining}
              value={receiveQty}
              onChange={(e) => setReceiveQty(Math.max(1, Number(e.target.value)))}
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-foreground font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-400 uppercase mb-1 text-[10px] tracking-wider">
              {t('procurement.targetLocId')} (Staging / Storage)
            </label>
            <ComboBox
              options={locOptions}
              value={targetLocId}
              onChange={setTargetLocId}
              placeholder={t('procurement.targetLocationPlaceholder')}
              searchPlaceholder={t('locations.searchLocations')}
            />
          </div>
        </div>

        <ReceiveHardwareSerialSection
          isSerialized={Boolean(activeItem?.is_serialized)}
          parsedSerialsCount={parsedSerials.length}
          receiveQty={receiveQty}
          snInput={snInput}
          onSnInputChange={setSnInput}
          tagPrefix={tagPrefix}
          onTagPrefixChange={setTagPrefix}
        />
      </div>
    </Modal>
  );
};

export const ReceiveModal = ReceiveItemModal;
