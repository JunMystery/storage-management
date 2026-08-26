import React, { useEffect, useState } from 'react';
import { ShoppingCart, FileText, Plus, PackageCheck, AlertCircle, Loader2, Box } from 'lucide-react';
import { Order, Invoice } from '../types';
import { api, request } from '../lib/api';
import { ReceiveModal, CreatePOModal } from '../components/ProcurementModals';
import { POInboundAssetModal } from '../components/procurement/POInboundAssetModal';
import { ProcurementOrdersTable } from '../components/procurement/ProcurementOrdersTable';
import { ProcurementInvoicesTable } from '../components/procurement/ProcurementInvoicesTable';
import { OrderDetailView } from './details/OrderDetailView';
import { useEntityDetail } from '../components/details/useEntityDetail';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { typography } from '../theme';

export const ProcurementView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'orders' | 'invoices'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Receiving state
  const [receivingOrder, setReceivingOrder] = useState<Order | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [receiveQty, setReceiveQty] = useState<number>(1);
  const [receiveLoc, setReceiveLoc] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [showPOInboundModal, setShowPOInboundModal] = useState(false);

  // Create PO state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newOrderNum, setNewOrderNum] = useState('');
  const [newOrderType, setNewOrderType] = useState<'inbound_po' | 'outbound_dispatch'>('inbound_po');
  const [itemsList, setItemsList] = useState<Array<{ id: string; name: string; sku: string }>>([]);
  const [selectedItemForPO, setSelectedItemForPO] = useState('');
  const [poQty, setPoQty] = useState(10);
  const [poUnitPrice, setPoUnitPrice] = useState(0);

  const { registerNavigationHandlers } = useEntityDetail();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordData, invData, itmData] = await Promise.all([
        api.listOrders(),
        api.listInvoices(),
        request<Array<{ id: string; name: string; sku: string }>>('/api/v1/items'),
      ]);
      const orderList = ordData || [];
      setOrders(orderList);
      setInvoices(invData || []);
      setItemsList(itmData || []);
      if (itmData && itmData.length > 0) {
        setSelectedItemForPO(itmData[0].id);
      }

      if (selectedOrder) {
        const updated = orderList.find((o) => o.id === selectedOrder.id);
        if (updated) setSelectedOrder(updated);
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

  useEffect(() => {
    registerNavigationHandlers({
      onNavigateToFullOrder: (orderId: string) => {
        const found = orders.find((o) => o.id === orderId || o.order_number === orderId);
        if (found) {
          setSelectedOrder(found);
        } else {
          api.getOrder(orderId)
            .then((ord) => ord && setSelectedOrder(ord))
            .catch(() => {});
        }
      },
    });
  }, [orders, registerNavigationHandlers]);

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
        order_number: newOrderNum || 'PO-' + Date.now().toString().slice(-6),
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

  if (selectedOrder) {
    return (
      <div className="space-y-3.5">
        <OrderDetailView
          order={selectedOrder}
          onBack={() => setSelectedOrder(null)}
          onApprove={handleApprove}
          onReceive={(ord) => {
            setReceivingOrder(ord);
            if (ord.items && ord.items.length > 0) setSelectedItemId(ord.items[0].id);
          }}
        />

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
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <Card padded className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h1 className={typography.pageTitle + ' flex items-center gap-2.5'}>
              <ShoppingCart className="w-5 h-5 text-emerald-400" />
              Procurement & Orders
            </h1>
            <p className={typography.caption + ' mt-0.5'}>
              Manage purchase orders, receiving dock, and supplier invoices.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex bg-surface-elevated p-1 rounded-xl border border-border">
              <button
                onClick={() => setActiveTab('orders')}
                className={'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition ' + (
                  activeTab === 'orders' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                )}
              >
                <PackageCheck className="w-4 h-4" /> Purchase Orders
              </button>
              <button
                onClick={() => setActiveTab('invoices')}
                className={'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition ' + (
                  activeTab === 'invoices' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                )}
              >
                <FileText className="w-4 h-4" /> Invoices
              </button>
            </div>
            {activeTab === 'orders' && (
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setShowPOInboundModal(true)}
                  icon={<Box className="w-4 h-4 text-emerald-400" />}
                >
                  PO Inbound (Multi-SN)
                </Button>
                <Button
                  variant="primary"
                  onClick={() => setShowCreateModal(true)}
                  icon={<Plus className="w-4 h-4" />}
                >
                  Create PO
                </Button>
              </div>
            )}
          </div>
        </div>
      </Card>

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 text-emerald-500 animate-spin" /></div>
      ) : activeTab === 'orders' ? (
        <ProcurementOrdersTable
          orders={orders}
          onApprove={handleApprove}
          onReceive={(ord) => {
            setReceivingOrder(ord);
            if (ord.items && ord.items.length > 0) setSelectedItemId(ord.items[0].id);
          }}
          onSelectOrder={(ord) => setSelectedOrder(ord)}
        />
      ) : (
        <ProcurementInvoicesTable invoices={invoices} />
      )}

      {showPOInboundModal && (
        <POInboundAssetModal
          isOpen={true}
          onClose={() => setShowPOInboundModal(false)}
          onSuccess={fetchData}
        />
      )}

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
