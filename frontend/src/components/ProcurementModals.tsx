import React from 'react';
import { Plus, PackageCheck } from 'lucide-react';
import { Order } from '../types';

interface ReceiveModalProps {
  order: Order;
  selectedItemId: string;
  setSelectedItemId: (id: string) => void;
  receiveQty: number;
  setReceiveQty: (qty: number) => void;
  receiveLoc: string;
  setReceiveLoc: (loc: string) => void;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export const ReceiveModal: React.FC<ReceiveModalProps> = ({
  order,
  selectedItemId,
  setSelectedItemId,
  receiveQty,
  setReceiveQty,
  receiveLoc,
  setReceiveLoc,
  submitting,
  onSubmit,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
        <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <PackageCheck className="w-5 h-5 text-emerald-400" /> Receive Inbound Shipment ({order.order_number})
        </h3>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Select Line Item</label>
            <select
              value={selectedItemId}
              onChange={(e) => setSelectedItemId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              {order.items?.map((it) => (
                <option key={it.id} value={it.id}>
                  {it.item_name || it.item_sku || it.item_id} (Fulfilled: {it.quantity_fulfilled}/{it.quantity_requested})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Qty Received</label>
              <input
                type="number"
                min={1}
                value={receiveQty}
                onChange={(e) => setReceiveQty(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Target Loc ID</label>
              <input
                type="text"
                placeholder="Location UUID"
                value={receiveLoc}
                onChange={(e) => setReceiveLoc(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition">Cancel</button>
            <button type="submit" disabled={submitting} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg transition">
              {submitting ? 'Receiving...' : 'Confirm Receipt'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface CreatePOModalProps {
  newOrderNum: string;
  setNewOrderNum: (n: string) => void;
  newOrderType: 'inbound_po' | 'outbound_dispatch';
  setNewOrderType: (t: 'inbound_po' | 'outbound_dispatch') => void;
  itemsList: Array<{ id: string; name: string; sku: string }>;
  selectedItemForPO: string;
  setSelectedItemForPO: (id: string) => void;
  poQty: number;
  setPoQty: (q: number) => void;
  poUnitPrice: number;
  setPoUnitPrice: (p: number) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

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
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
        <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <Plus className="w-5 h-5 text-emerald-400" /> Create Purchase Order
        </h3>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Order #</label>
              <input
                type="text"
                placeholder="PO-2026-XXXX (Optional)"
                value={newOrderNum}
                onChange={(e) => setNewOrderNum(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Order Type</label>
              <select
                value={newOrderType}
                onChange={(e) => setNewOrderType(e.target.value as any)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
              >
                <option value="inbound_po">Inbound PO</option>
                <option value="outbound_dispatch">Outbound Dispatch</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Select Item</label>
            <select
              value={selectedItemForPO}
              onChange={(e) => setSelectedItemForPO(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              {itemsList.map((it) => (
                <option key={it.id} value={it.id}>{it.name} ({it.sku})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Quantity</label>
              <input
                type="number"
                min={1}
                value={poQty}
                onChange={(e) => setPoQty(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Unit Price ($)</label>
              <input
                type="number"
                step="0.01"
                value={poUnitPrice}
                onChange={(e) => setPoUnitPrice(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg transition">Create PO</button>
          </div>
        </form>
      </div>
    </div>
  );
};
