import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Loader2, AlertCircle, ShoppingCart, Building2 } from 'lucide-react';
import { Order } from '../types';
import { api } from '../lib/api';
import { useI18n } from '../i18n/useI18n';
import { useAppNavigation } from '../context/NavigationContext';
import { SubTabBar, TabItem } from '../components/common/SubTabBar';
import { VendorView } from './VendorView';
import { ProcurementHeader } from '../components/procurement/ProcurementHeader';
import { ProcurementOrdersTable } from '../components/procurement/ProcurementOrdersTable';
import { ConfirmDeliveryModal } from '../components/procurement/ConfirmDeliveryModal';
import { useOrderLifecycle } from '../hooks/useOrderLifecycle';
import {
  ProcurementFilterDialog,
  ProcurementFilterState,
  DEFAULT_PROCUREMENT_FILTERS,
  countActiveProcurementFilters,
} from '../components/procurement/ProcurementFilterDialog';
import { OrderDetailView } from './details/OrderDetailView';
import { useEntityDetail } from '../components/details/useEntityDetail';
import { useDepartment } from '../context/DepartmentContext';
import { useAuth } from '../context/AuthContext';
import { ProcurementMetricsBar, filterProcurementOrders } from './ProcurementMetricsBar';

export const ProcurementView: React.FC = () => {
  const { t } = useI18n();
  const { navigateToView, setSubBreadcrumb, getViewActiveTab, setViewActiveTab } = useAppNavigation();
  const activeTab = getViewActiveTab('procurement', 'orders');

  const procurementTabs: TabItem[] = [
    { id: 'orders', label: t('nav.tabOrders'), icon: ShoppingCart },
    { id: 'vendors', label: t('nav.tabVendors'), icon: Building2 },
  ];

  const handleTabChange = (tabId: string) => {
    setViewActiveTab('procurement', tabId);
    if (tabId === 'vendors') {
      setSubBreadcrumb({
        label: t('nav.tabVendors'),
        labelKey: 'nav.tabVendors',
        onBack: () => handleTabChange('orders'),
      });
    } else {
      setSubBreadcrumb(null);
    }
  };

  const { currentDepartmentId } = useDepartment();
  const { user } = useAuth();
  const isViewer = user?.role === 'viewer';
  const isAdminOrManager = user?.role === 'admin' || user?.role === 'manager';
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [metricFilter, setMetricFilter] = useState<'all' | 'active' | 'in_progress' | 'completed'>('all');
  const [filters, setFilters] = useState<ProcurementFilterState>(DEFAULT_PROCUREMENT_FILTERS);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState<boolean>(false);

  useEffect(() => {
    if (selectedOrder) {
      setSubBreadcrumb({
        label: selectedOrder.order_number,
        onBack: () => setSelectedOrder(null),
      });
    } else {
      setSubBreadcrumb(null);
    }
    return () => {
      setSubBreadcrumb(null);
    };
  }, [selectedOrder, setSubBreadcrumb]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const ordersRes = await api.listOrders(undefined, undefined, currentDepartmentId || undefined);
      setOrders(ordersRes || []);
      setError(null);
    } catch (err: any) {
      setError(err?.message || t('procurement.loadError'));
    } finally {
      setLoading(false);
    }
  }, [t, currentDepartmentId]);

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
        department_id: currentDepartmentId || undefined,
        notes: t('procurement.directRequisitionNotes'),
      });
      setSelectedOrder(newPO);
      setError(null);
    } catch (err: any) {
      setError(err?.message || t('procurement.createError'));
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = useMemo(() => {
    return filterProcurementOrders(orders, filters, metricFilter, searchQuery, currentDepartmentId);
  }, [orders, filters, metricFilter, searchQuery, currentDepartmentId]);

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
      <SubTabBar
        tabs={procurementTabs}
        activeTab={activeTab}
        onChange={handleTabChange}
      />

      {activeTab === 'vendors' ? (
        <VendorView onSelectVendorOrders={(vName) => {
          handleTabChange('orders');
          setSearchQuery(vName);
        }} />
      ) : (
        <>
          <ProcurementHeader
            onOpenStagingDock={!isViewer ? () => navigateToView('staging-intake') : undefined}
            onCreatePO={!isViewer ? handleCreatePO : undefined}
          />

          <ProcurementMetricsBar
            orders={orders}
            metricFilter={metricFilter}
            onSelectMetricFilter={setMetricFilter}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            activeFilterCount={countActiveProcurementFilters(filters)}
            onOpenFilterDialog={() => setIsFilterDialogOpen(true)}
          />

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
      ) : (
        <ProcurementOrdersTable
          orders={filteredOrders}
          isLoading={loading}
          onApprove={isAdminOrManager ? lifecycle.handleApprove : undefined}
          onReject={isAdminOrManager ? lifecycle.handleReject : undefined}
          onDiscard={!isViewer ? lifecycle.handleDiscard : undefined}
          onReceive={!isViewer ? (ord) => navigateToView('po-staging', { orderId: ord.id }) : undefined}
          onSelectOrder={(ord) => setSelectedOrder(ord)}
          onConfirmDelivery={!isViewer ? (ord) => lifecycle.setDeliveryModalOrder(ord) : undefined}
          onCancelOrder={isAdminOrManager ? lifecycle.handleCancel : undefined}
          onBulkApprove={isAdminOrManager ? lifecycle.handleBulkApprove : undefined}
          onBulkReject={isAdminOrManager ? lifecycle.handleBulkReject : undefined}
          onBulkConfirmDelivery={!isViewer ? lifecycle.handleBulkConfirmDelivery : undefined}
          onBulkCancel={isAdminOrManager ? lifecycle.handleBulkCancel : undefined}
          onBulkDiscard={!isViewer ? lifecycle.handleBulkDiscard : undefined}
        />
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
        </>
      )}
    </div>
  );
};
