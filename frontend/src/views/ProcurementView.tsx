import React, { useState, useEffect } from 'react';
import { Order, Invoice } from '../types';
import { api } from '../lib/api';
import { useI18n } from '../i18n/useI18n';
import { useAppNavigation } from '../context/NavigationContext';
import { Button } from '../components/common/Button';
import { ProcurementOrdersTable } from '../components/procurement/ProcurementOrdersTable';
import { ProcurementInvoicesTable } from '../components/procurement/ProcurementInvoicesTable';
import { ProcurementMetricStrip } from '../components/procurement/ProcurementMetricStrip';
import { ReceiveModal } from '../components/ProcurementModals';
import { OrderDetailView } from './details/OrderDetailView';
import {
  ShoppingCart,
  Plus,
  Loader2,
  AlertCircle,
  FileText,
} from 'lucide-react';

export const ProcurementView: React.FC = () => {
  const { t } = useI18n();
  const { navigateToView } = useAppNavigation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'orders' | 'invoices'>('orders');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Receive modal states
  const [receivingOrder, setReceivingOrder] = useState<Order | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [receiveQty, setReceiveQty] = useState<number>(1);
  const [receiveLoc, setReceiveLoc] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ordersRes, invRes] = await Promise.all([
        api.listOrders(),
        api.listInvoices(),
      ]);
      setOrders(ordersRes || []);
      setInvoices(invRes || []);
      setError(null);
    } catch (err: any) {
      setError(err?.message || 'Failed to load procurement data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApprove = async (orderId: string) => {
    try {
      await api.approveOrder(orderId);
      await fetchData();
    } catch (err: any) {
      alert(err?.message || 'Failed to approve order');
    }
  };

  const handleReceiveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receivingOrder || !selectedItemId) return;
    try {
      setSubmitting(true);
      await api.receiveOrderItem(receivingOrder.id, selectedItemId, receiveQty, receiveLoc || '');
      setReceivingOrder(null);
      await fetchData();
    } catch (err: any) {
      alert(err?.message || 'Failed to receive items');
    } finally {
      setSubmitting(false);
    }
  };

  if (selectedOrder) {
    return (
      <OrderDetailView
        order={selectedOrder}
        onBack={() => setSelectedOrder(null)}
        onApprove={handleApprove}
        onReceive={(ord) => {
          setReceivingOrder(ord);
          if (ord.items && ord.items.length > 0) setSelectedItemId(ord.items[0].id);
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-xl p-4 shadow-md">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight flex items-center space-x-2.5">
            <ShoppingCart className="w-5 h-5 text-emerald-400" />
            <span>{t('procurement.title')}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {t('procurement.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Tab buttons */}
          <div className="flex bg-surface-elevated p-1 rounded-xl border border-border text-xs">
            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                activeTab === 'orders'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-foreground'
              }`}
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>{t('procurement.title')}</span>
            </button>
            <button
              onClick={() => setActiveTab('invoices')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                activeTab === 'invoices'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-foreground'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{t('procurement.invoices')}</span>
            </button>
          </div>

          <Button
            variant="primary"
            onClick={() => navigateToView('po-staging')}
            icon={<Plus className="w-4 h-4" />}
          >
            {t('procurement.createOrder')}
          </Button>
        </div>
      </div>

      {/* KPI Metric Strip */}
      <ProcurementMetricStrip orders={orders} />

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
};
