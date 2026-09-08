import React, { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Loader2, AlertCircle, FileText } from 'lucide-react';
import { Order, Invoice } from '../types';
import { api } from '../lib/api';
import { useI18n } from '../i18n/useI18n';
import { useAppNavigation } from '../context/NavigationContext';
import { ProcurementOrdersTable } from '../components/procurement/ProcurementOrdersTable';
import { ProcurementInvoicesTable } from '../components/procurement/ProcurementInvoicesTable';
import { ProcurementMetricStrip } from '../components/procurement/ProcurementMetricStrip';
import { OrderDetailView } from './details/OrderDetailView';
import { useEntityDetail } from '../components/details/useEntityDetail';
import { CreateOrderModal } from '../components/procurement/CreateOrderModal';

export const ProcurementView: React.FC = () => {
  const { t } = useI18n();
  const { navigateToView } = useAppNavigation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'orders' | 'invoices'>('orders');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showCreateOrder, setShowCreateOrder] = useState<boolean>(false);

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

  const { registerNavigationHandlers } = useEntityDetail();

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
          api.getOrder(orderId).then((ord) => ord && setSelectedOrder(ord)).catch(() => {});
        }
      },
    });
  }, [orders, registerNavigationHandlers]);

  const handleApprove = async (orderId: string) => {
    try {
      await api.approveOrder(orderId);
      await fetchData();
    } catch (err: any) {
      alert(err?.message || 'Failed to approve order');
    }
  };

  if (selectedOrder) {
    return (
      <OrderDetailView
        order={selectedOrder}
        onBack={() => setSelectedOrder(null)}
        onApprove={handleApprove}
        onReceive={(ord) => {
          navigateToView('po-staging', { orderId: ord.id });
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

          <button
            onClick={() => setShowCreateOrder(true)}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>{t('procurement.createOrder')}</span>
          </button>
        </div>
      </div>

      {/* Metric Strip */}
      <ProcurementMetricStrip orders={orders} />

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-2 text-rose-400 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-slate-400 bg-surface border border-border rounded-xl">
          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-400" />
          <span className="text-xs font-mono">{t('common.loading')}...</span>
        </div>
      ) : activeTab === 'orders' ? (
        <ProcurementOrdersTable
          orders={orders}
          isLoading={loading}
          onApprove={handleApprove}
          onReceive={(ord) => navigateToView('po-staging', { orderId: ord.id })}
          onSelectOrder={(ord) => setSelectedOrder(ord)}
        />
      ) : (
        <ProcurementInvoicesTable invoices={invoices} />
      )}

      {showCreateOrder && (
        <CreateOrderModal
          isOpen={showCreateOrder}
          onClose={() => setShowCreateOrder(false)}
          onSuccess={() => {
            setShowCreateOrder(false);
            fetchData();
          }}
        />
      )}
    </div>
  );
};
