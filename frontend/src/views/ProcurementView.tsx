import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Loader2, AlertCircle, Search } from 'lucide-react';
import { Order, Invoice } from '../types';
import { api } from '../lib/api';
import { useI18n } from '../i18n/useI18n';
import { useAppNavigation } from '../context/NavigationContext';
import { ProcurementHeader } from '../components/procurement/ProcurementHeader';
import { ProcurementOrdersTable } from '../components/procurement/ProcurementOrdersTable';
import { ProcurementInvoicesTable } from '../components/procurement/ProcurementInvoicesTable';
import { ProcurementMetricStrip } from '../components/procurement/ProcurementMetricStrip';
import { ConfirmDeliveryModal } from '../components/procurement/ConfirmDeliveryModal';
import { useOrderLifecycle } from '../hooks/useOrderLifecycle';
import {
  ProcurementFilterDialog,
  ProcurementFilterState,
  DEFAULT_PROCUREMENT_FILTERS,
  countActiveProcurementFilters,
} from '../components/procurement/ProcurementFilterDialog';
import { FilterTriggerButton } from '../components/common/FilterTriggerButton';
import { OrderDetailView } from './details/OrderDetailView';
import { useEntityDetail } from '../components/details/useEntityDetail';

export const ProcurementView: React.FC = () => {
  const { t } = useI18n();
  const { navigateToView } = useAppNavigation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'orders' | 'invoices'>('orders');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [metricFilter, setMetricFilter] = useState<'all' | 'active' | 'in_progress' | 'completed'>('all');
  const [filters, setFilters] = useState<ProcurementFilterState>(DEFAULT_PROCUREMENT_FILTERS);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState<boolean>(false);

  const fetchData = useCallback(async () => {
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
  }, []);

  const lifecycle = useOrderLifecycle({
    onRefresh: fetchData,
    onSelectOrder: setSelectedOrder,
  });

  const { registerNavigationHandlers } = useEntityDetail();

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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

  // Direct PO Creation Workflow: Create PO to DB as draft -> Move to detail page to input items (No dialog)
  const handleCreatePO = async () => {
    try {
      setLoading(true);
      const newPO = await api.createOrder({
        order_type: 'inbound_po',
        status: 'draft',
        notes: 'Direct Procurement Inbound Requisition',
      });
      setSelectedOrder(newPO);
      setError(null);
    } catch (err: any) {
      setError(err?.message || 'Failed to create PO');
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (filters.status !== 'all' && o.status !== filters.status) return false;
      if (filters.orderType !== 'all' && o.order_type !== filters.orderType) return false;

      if (metricFilter === 'active' && (o.status === 'completed' || o.status === 'cancelled' || o.status === 'rejected')) return false;
      if (metricFilter === 'in_progress' && o.status !== 'in_progress' && o.status !== 'approved') return false;
      if (metricFilter === 'completed' && o.status !== 'completed') return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const num = (o.order_number || '').toLowerCase();
      const notes = (o.notes || '').toLowerCase();
      const creator = (o.created_by_name || '').toLowerCase();
      return num.includes(q) || notes.includes(q) || creator.includes(q);
    });
  }, [orders, filters, metricFilter, searchQuery]);

  const filteredInvoices = useMemo(() => {
    if (!searchQuery.trim()) return invoices;
    const q = searchQuery.toLowerCase();
    return invoices.filter((inv) => {
      const num = (inv.invoice_number || '').toLowerCase();
      const entity = (inv.entity_name || '').toLowerCase();
      const notes = (inv.notes || '').toLowerCase();
      return num.includes(q) || entity.includes(q) || notes.includes(q);
    });
  }, [invoices, searchQuery]);

  if (selectedOrder) {
    return (
      <OrderDetailView
        order={selectedOrder}
        onBack={() => {
          setSelectedOrder(null);
          fetchData();
        }}
        onApprove={lifecycle.handleApprove}
        onDiscard={lifecycle.handleDiscard}
        onSubmitApproval={lifecycle.handleSubmitApproval}
        onReceive={(ord) => {
          navigateToView('po-staging', { orderId: ord.id });
        }}
        onUpdateOrder={(updated) => {
          setSelectedOrder(updated);
        }}
      />
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <ProcurementHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenStagingDock={() => navigateToView('staging-intake')}
        onCreatePO={handleCreatePO}
      />

      <ProcurementMetricStrip
        orders={orders}
        activeFilter={metricFilter}
        onSelectFilter={setMetricFilter}
      />

      <div className="flex items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('procurement.searchOrdersPlaceholder')}
            className="w-full pl-10 pr-4 py-2 bg-surface border border-border focus:border-emerald-500 rounded-xl text-xs text-foreground placeholder-slate-400 outline-none shadow-sm transition-all"
          />
        </div>
        <FilterTriggerButton
          activeCount={countActiveProcurementFilters(filters)}
          onClick={() => setIsFilterDialogOpen(true)}
          shortcutHint="F"
        />
      </div>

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
          orders={filteredOrders}
          isLoading={loading}
          onApprove={lifecycle.handleApprove}
          onReject={lifecycle.handleReject}
          onDiscard={lifecycle.handleDiscard}
          onReceive={(ord) => navigateToView('po-staging', { orderId: ord.id })}
          onSelectOrder={(ord) => setSelectedOrder(ord)}
          onConfirmDelivery={(ord) => lifecycle.setDeliveryModalOrder(ord)}
          onCancelOrder={lifecycle.handleCancel}
          onBulkApprove={lifecycle.handleBulkApprove}
          onBulkReject={lifecycle.handleBulkReject}
          onBulkConfirmDelivery={lifecycle.handleBulkConfirmDelivery}
          onBulkCancel={lifecycle.handleBulkCancel}
          onBulkDiscard={lifecycle.handleBulkDiscard}
        />
      ) : (
        <ProcurementInvoicesTable invoices={filteredInvoices} />
      )}

      <ProcurementFilterDialog
        isOpen={isFilterDialogOpen}
        onClose={() => setIsFilterDialogOpen(false)}
        filters={filters}
        onUpdateFilter={(k, v) => setFilters((prev) => ({ ...prev, [k]: v }))}
        onResetFilters={() => setFilters(DEFAULT_PROCUREMENT_FILTERS)}
        matchCount={filteredOrders.length}
        totalCount={orders.length}
      />

      <ConfirmDeliveryModal
        isOpen={Boolean(lifecycle.deliveryModalOrder)}
        order={lifecycle.deliveryModalOrder}
        onClose={() => lifecycle.setDeliveryModalOrder(null)}
        onConfirm={lifecycle.handleConfirmDelivery}
        isSubmitting={lifecycle.isDelivering}
      />
    </div>
  );
};
