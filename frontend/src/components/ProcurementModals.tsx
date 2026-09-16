import React from 'react';
import { Plus } from 'lucide-react';
import { Modal } from './common/Modal';
import { ComboBox, ComboBoxOption } from './common/ComboBox';
import { useI18n } from '../i18n/useI18n';

export { ReceiveItemModal, ReceiveModal } from './procurement/ReceiveItemModal';
export type { ReceiveItemModalProps } from './procurement/ReceiveItemModal';

interface CreatePOModalProps {
  newOrderNum: string;
  setNewOrderNum: (n: string) => void;
  newOrderType: 'inbound_po' | 'outbound_dispatch';
  setNewOrderType: (t: 'inbound_po' | 'outbound_dispatch') => void;
  itemsList: Array<{ id: string; name: string; sku: string; is_serialized?: boolean }>;
  selectedItemForPO: string;
  setSelectedItemForPO: (id: string) => void;
  poQty: number;
  setPoQty: (q: number) => void;
  poUnitPrice: number;
  setPoUnitPrice: (p: number) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

const ORDER_TYPE_OPTIONS: ComboBoxOption[] = [
  { value: 'inbound_po', label: 'Inbound PO (Procurement)' },
  { value: 'outbound_dispatch', label: 'Outbound Dispatch' },
];

export const CreatePOModal: React.FC<CreatePOModalProps> = ({
  newOrderNum,
  setNewOrderNum,
  newOrderType,
  setNewOrderType,
  itemsList,
  selectedItemForPO,
  setSelectedItemForPO,
  poQty,
  setPoQty,
  poUnitPrice,
  setPoUnitPrice,
  onSubmit,
  onClose,
}) => {
  const { t } = useI18n();
  const itemOptions: ComboBoxOption[] = itemsList.map((it) => ({
    value: it.id,
    label: `${it.is_serialized ? '[Model] ' : '[Part] '}${it.name} (${it.sku})`,
    sublabel: `SKU: ${it.sku} • ${it.is_serialized ? 'Hardware Asset Model' : 'Consumable Bulk Item'}`,
  }));

  const footerContent = (
    <div className="flex justify-end gap-3">
      <button
        type="button"
        onClick={onClose}
        className="px-4 py-2 bg-surface-elevated hover:bg-surface text-foreground border border-border rounded-xl text-xs font-semibold transition"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onSubmit}
        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg transition"
      >
        Create PO
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Create Purchase Order"
      subtitle="Register procurement requisition or dispatch order"
      icon={<Plus className="w-5 h-5 text-emerald-400" />}
      maxWidth="lg"
      footer={footerContent}
    >
      <form onSubmit={onSubmit} className="space-y-4 text-xs">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-slate-400 uppercase mb-1 text-[10px] tracking-wider">
              {t('procurement.orderNumber')}
            </label>
            <input
              type="text"
              placeholder="PO-2026-XXXX"
              value={newOrderNum}
              onChange={(e) => setNewOrderNum(e.target.value)}
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-400 uppercase mb-1 text-[10px] tracking-wider">
              {t('procurement.orderType')}
            </label>
            <ComboBox
              options={ORDER_TYPE_OPTIONS}
              value={newOrderType}
              onChange={(v) => setNewOrderType(v as any)}
              placeholder={t('procurement.orderTypePlaceholder')}
            />
          </div>
        </div>
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1 text-[10px] tracking-wider">
            {t('procurement.orderItem')}
          </label>
          <ComboBox
            options={itemOptions}
            value={selectedItemForPO}
            onChange={setSelectedItemForPO}
            placeholder={t('procurement.searchCatalogSku')}
            searchPlaceholder={t('procurement.searchItemOrSku')}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-slate-400 uppercase mb-1 text-[10px] tracking-wider">
              Quantity
            </label>
            <input
              type="number"
              min={1}
              value={poQty}
              onChange={(e) => setPoQty(Number(e.target.value))}
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-400 uppercase mb-1 text-[10px] tracking-wider">
              Unit Price ($)
            </label>
            <input
              type="number"
              step="0.01"
              value={poUnitPrice}
              onChange={(e) => setPoUnitPrice(Number(e.target.value))}
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
