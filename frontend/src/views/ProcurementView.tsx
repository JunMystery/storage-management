import React, { useEffect, useState } from 'react';
import { ShoppingCart, FileText, Plus, PackageCheck, AlertCircle, Loader2 } from 'lucide-react';
import { Order, Invoice } from '../types';
import { api, request } from '../lib/api';
import { ReceiveModal, CreatePOModal } from '../components/ProcurementModals';

export const ProcurementView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'orders' | 'invoices'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Receiving state
  const [receivingOrder, setReceivingOrder] = useState<Order | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [receiveQty, setReceiveQty] = useState<number>(1);
  const [receiveLoc, setReceiveLoc] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  // Create PO state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newOrderNum, setNewOrderNum] = useState('');
  const [newOrderType, setNewOrderType] = useState<'inbound_po' | 'outbound_dispatch'>('inbound_po');
  const [itemsList, setItemsList] = useState<Array<{ id: string; name: string; sku: string }>>([]);
  const [selectedItemForPO, setSelectedItemForPO] = useState('');
  const [poQty, setPoQty] = useState(10);
  const [poUnitPrice, setPoUnitPrice] = useState(0);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordData, invData, itmData] = await Promise.all([
        api.listOrders(),
        api.listInvoices(),
        request<Array<{ id: string; name: string; sku: string }>>('/api/v1/items'),
      ]);
      setOrders(ordData || []);
      setInvoices(invData || []);
      setItemsList(itmData || []);
      if (itmData && itmData.length > 0) {
        setSelectedItemForPO(itmData[0].id);
      }
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load procurement data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApprove = async (id: string) => {
    try {
      await api.approveOrder(id);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to approve order');
    }
  };

  const handleReceiveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receivingOrder || !selectedItemId) return;
    setSubmitting(true);
    try {
      await api.receiveOrderItem(receivingOrder.id, selectedItemId, receiveQty, receiveLoc);
      setReceivingOrder(null);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to receive item');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreatePO = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemForPO) return;
    try {
      await api.createOrder({
        order_number: newOrderNum || `PO-${Date.now().toString().slice(-6)}`,
        order_type: newOrderType,
        status: 'approved',
        items: [
          {
            item_id: selectedItemForPO,
            quantity_requested: Number(poQty),
            unit_price: Number(poUnitPrice),
          } as any,
        ],
      });
      setShowCreateModal(false);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to create order');
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <ShoppingCart className="w-7 h-7 text-emerald-400" />
            Procurement & Orders
          </h1>
          <p className="text-sm text-slate-400 mt-1">Manage purchase orders, receiving dock, and supplier invoices.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-800/80 p-1 rounded-xl border border-slate-700">
            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
                activeTab === 'orders' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <PackageCheck className="w-4 h-4" /> Purchase Orders
            </button>
            <button
              onClick={() => setActiveTab('invoices')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
                activeTab === 'invoices' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="w-4 h-4" /> Invoices
            </button>
          </div>
          {activeTab === 'orders' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-900/20 transition"
            >
              <Plus className="w-4 h-4" /> Create PO
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0" /> {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 text-emerald-500 animate-spin" /></div>
      ) : activeTab === 'orders' ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-800/60 text-slate-400 uppercase text-[10px] tracking-wider font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4">Order #</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Line Items</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {orders.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-8 text-slate-500">No orders found</td></tr>
                ) : (
                  orders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-800/30 transition">
                      <td className="px-6 py-4 font-mono font-medium text-slate-200">{ord.order_number}</td>
                      <td className="px-6 py-4"><span className="text-xs uppercase text-slate-400">{ord.order_type}</span></td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          ord.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          ord.status === 'approved' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' :
                          'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>{ord.status}</span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400">{ord.items?.length || 0} line item(s)</td>
                      <td className="px-6 py-4 text-xs text-slate-400">{new Date(ord.created_at).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {ord.status === 'pending_approval' && (
                          <button onClick={() => handleApprove(ord.id)} className="px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold transition">Approve</button>
                        )}
                        {ord.status !== 'completed' && (
                          <button
                            onClick={() => {
                              setReceivingOrder(ord);
                              if (ord.items && ord.items.length > 0) setSelectedItemId(ord.items[0].id);
                            }}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition"
                          >
                            Receive
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-800/60 text-slate-400 uppercase text-[10px] tracking-wider font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4">Invoice #</th>
                  <th className="px-6 py-4">Entity</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Payment</th>
                  <th className="px-6 py-4">Issue Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {invoices.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-8 text-slate-500">No invoices recorded</td></tr>
                ) : (
                  invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-800/30 transition">
                      <td className="px-6 py-4 font-mono font-medium text-slate-200">{inv.invoice_number}</td>
                      <td className="px-6 py-4 text-slate-300">{inv.entity_name}</td>
                      <td className="px-6 py-4 font-mono text-emerald-400">${inv.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {inv.currency}</td>
                      <td className="px-6 py-4"><span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">{inv.payment_status}</span></td>
                      <td className="px-6 py-4 text-xs text-slate-400">{new Date(inv.issue_date).toLocaleDateString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Receive Modal */}
      {receivingOrder && (
        <ReceiveModal
          order={receivingOrder}
          selectedItemId={selectedItemId}
          setSelectedItemId={setSelectedItemId}
          receiveQty={receiveQty}
          setReceiveQty={setReceiveQty}
          receiveLoc={receiveLoc}
          setReceiveLoc={setReceiveLoc}
          submitting={submitting}
          onSubmit={handleReceiveSubmit}
          onClose={() => setReceivingOrder(null)}
        />
      )}

      {/* Create PO Modal */}
      {showCreateModal && (
        <CreatePOModal
          newOrderNum={newOrderNum}
          setNewOrderNum={setNewOrderNum}
          newOrderType={newOrderType}
          setNewOrderType={setNewOrderType}
          itemsList={itemsList}
          selectedItemForPO={selectedItemForPO}
          setSelectedItemForPO={setSelectedItemForPO}
          poQty={poQty}
          setPoQty={setPoQty}
          poUnitPrice={poUnitPrice}
          setPoUnitPrice={setPoUnitPrice}
          onSubmit={handleCreatePO}
          onClose={() => setShowCreateModal(false)}
        />
      )}
    </div>
  );
};
