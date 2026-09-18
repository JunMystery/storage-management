import React, { useState, useEffect, useMemo } from 'react';
import { Order, Item, OrderItem } from '../../../types';
import { api } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import { ViewHeaderBreadcrumbs } from '../../../components/common/ViewHeaderBreadcrumbs';
import { LifecycleStepper, LifecycleStep, StepState } from '../../../components/common/LifecycleStepper';
import { OrderItemsTable } from '../OrderItemsTable';
import { StagingSearchInput } from '../../../components/procurement/staging/StagingSearchInput';
import { POItemAddModal } from './POItemAddModal';
import { PurchaseOrderSidebar } from './PurchaseOrderSidebar';
import { POInvoiceMatchingTab } from './POInvoiceMatchingTab';
import { PurchaseOrderAuditTab } from './PurchaseOrderAuditTab';
import { ConfirmDeliveryModal } from '../../../components/procurement/ConfirmDeliveryModal';
import { Boxes, FileText, History, Printer, PackagePlus } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';
import { dialog } from '../../../context/DialogContext';

interface PurchaseOrderDetailViewProps {
  order: Order;
  onBack: () => void;
  onApprove: (id: string) => void;
  onReceive: (order: Order) => void;
  onUpdateOrder?: (order: Order) => void;
  onDiscard?: (id: string) => void;
  onSubmitApproval?: (id: string) => void;
}

export const PurchaseOrderDetailView: React.FC<PurchaseOrderDetailViewProps> = ({
  order,
  onBack,
  onApprove,
  onReceive,
  onUpdateOrder,
  onDiscard,
  onSubmitApproval,
}) => {
  const { t } = useI18n();
  const { user } = useAuth();
  const [currentOrder, setCurrentOrder] = useState<Order>(order);
  const [activeTab, setActiveTab] = useState<'items' | 'invoices' | 'audit'>('items');
  const [availableItems, setAvailableItems] = useState<Item[]>([]);
  const [scannedItem, setScannedItem] = useState<Item | null>(null);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
  const [isSubmittingDelivery, setIsSubmittingDelivery] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  const [notes, setNotes] = useState(order.notes || '');
  const [referenceTicket, setReferenceTicket] = useState(order.reference_ticket || '');
  const [vendorPoNumber, setVendorPoNumber] = useState(order.vendor_po_number || '');
  const [invoiceId, setInvoiceId] = useState(order.invoice_id || '');
  const [currency, setCurrency] = useState(order.currency || 'USD');

  const isCreator = Boolean(
    (currentOrder.created_by_user_id && user && currentOrder.created_by_user_id === user.id) ||
    (currentOrder.assigned_user_id && user && currentOrder.assigned_user_id === user.id)
  );
  const isViewer = user?.role === 'viewer';
  const isAdminOrManager = user?.role === 'admin' || user?.role === 'manager';
  const canEditDraft = !isViewer && (isCreator || isAdminOrManager) && currentOrder.status === 'draft';
  const canDiscard = !isViewer && (isCreator || isAdminOrManager) && currentOrder.status === 'draft';
  const canSubmitApproval = !isViewer && (isCreator || isAdminOrManager) && currentOrder.status === 'draft';
  const canApprove = isAdminOrManager && (currentOrder.status === 'pending_approval' || currentOrder.status === 'draft');

  useEffect(() => {
    setCurrentOrder(order);
    setNotes(order.notes || '');
    setReferenceTicket(order.reference_ticket || '');
    setVendorPoNumber(order.vendor_po_number || '');
    setInvoiceId(order.invoice_id || '');
    setCurrency(order.currency || 'USD');
  }, [order]);

  useEffect(() => {
    api.listItems().then((its) => setAvailableItems(its || [])).catch(() => {});
  }, []);

  const handleAddItem = async (itemData: Partial<OrderItem>) => {
    const updated = await api.addOrderItem(currentOrder.id, itemData);
    setCurrentOrder(updated);
    onUpdateOrder?.(updated);
  };

  const handleSaveDraft = async () => {
    try {
      setIsSavingDraft(true);
      const updated = await api.updateOrder(currentOrder.id, {
        notes,
        reference_ticket: referenceTicket,
        vendor_po_number: vendorPoNumber,
        invoice_id: invoiceId,
        currency,
      });
      setCurrentOrder(updated);
      onUpdateOrder?.(updated);
      dialog.alert(t('procurement.draftSavedSuccess'), 'success');
    } catch (err: any) {
      dialog.alert(err?.message || 'Failed to save draft', 'error');
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleConfirmDelivery = async (orderId: string) => {
    try {
      setIsSubmittingDelivery(true);
      const updated = await api.confirmOrderDelivery(orderId);
      setCurrentOrder(updated);
      onUpdateOrder?.(updated);
      setIsDeliveryModalOpen(false);
      dialog.alert(t('procurement.deliveryConfirmedSuccess'), 'success');
    } catch (err: any) {
      dialog.alert(err?.message || 'Failed to confirm delivery', 'error');
    } finally {
      setIsSubmittingDelivery(false);
    }
  };

  const handleCancelOrder = async (ord: Order) => {
    const promptMsg = `${t('procurement.cancelOrderConfirm')} (${ord.order_number})\n${t('procurement.cancelReasonPrompt')}`;
    const reason = await dialog.prompt(promptMsg);
    if (reason === null) return;
    try {
      const updated = await api.cancelOrder(ord.id, reason || undefined);
      setCurrentOrder(updated);
      onUpdateOrder?.(updated);
    } catch (err: any) {
      dialog.alert(err?.message || 'Failed to cancel order', 'error');
    }
  };

  const lineItems = currentOrder.items || [];
  const totalRequested = lineItems.reduce((acc, i) => acc + (i.quantity_requested || 0), 0);
  const totalFulfilled = lineItems.reduce((acc, i) => acc + (i.quantity_fulfilled || 0), 0);
  const fulfillPct = totalRequested > 0 ? Math.round((totalFulfilled / totalRequested) * 100) : 0;
  const totalValuation = lineItems.reduce(
    (acc, i) => acc + (i.subtotal || (i.unit_price || 0) * (i.quantity_requested || 0)),
    0
  );

  const canReceive = !isViewer && currentOrder.status === 'in_progress';

  const lifecycleSteps: LifecycleStep[] = useMemo(() => {
    const statusOrder: Record<string, number> = { draft: 0, pending_approval: 1, approved: 2, in_progress: 3, completed: 4 };
    const curIdx = statusOrder[currentOrder.status] ?? 0;
    const getStatus = (idx: number): StepState =>
      currentOrder.status === 'cancelled' ? 'cancelled' : curIdx > idx ? 'completed' : curIdx === idx ? 'current' : 'upcoming';
    return [
      { label: t('lifecycle.draft'), status: getStatus(0) },
      { label: t('lifecycle.approval'), status: getStatus(1) },
      { label: t('lifecycle.ordered'), status: getStatus(2) },
      { label: t('lifecycle.receiving'), status: getStatus(3) },
      { label: t('lifecycle.completed'), status: getStatus(4) },
    ];
  }, [currentOrder.status, t]);

  const tabs = [
    { id: 'items', label: `${t('procurement.lineItems')} (${lineItems.length})`, icon: Boxes },
    { id: 'invoices', label: `${t('procurement.vendorInvoices')} (${(currentOrder.invoices || []).length})`, icon: FileText },
    { id: 'audit', label: t('procurement.activityHistory'), icon: History },
  ];

  const handleRefreshOrder = async () => {
    try {
      const fresh = await api.getOrder(currentOrder.id);
      if (fresh) {
        setCurrentOrder(fresh);
        onUpdateOrder?.(fresh);
      }
    } catch {}
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <ViewHeaderBreadcrumbs
        breadcrumbs={[
          { label: t('procurement.ordersTab'), onClick: onBack },
          { label: currentOrder.order_number, isCurrent: true },
        ]}
        onBack={onBack}
        actions={
          <button
            onClick={() => window.print()}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-surface border border-border rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-surface-elevated transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t('procurement.printPo')}</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <PurchaseOrderSidebar
          order={currentOrder}
          totalValuation={totalValuation}
          fulfillPct={fulfillPct}
          totalFulfilled={totalFulfilled}
          totalRequested={totalRequested}
          selectedCurrency={currency}
          onCurrencyChange={setCurrency}
          vendorPoNumber={vendorPoNumber}
          onVendorPoNumberChange={setVendorPoNumber}
          canSubmitApproval={canSubmitApproval}
          canDiscard={canDiscard}
          canApprove={canApprove}
          canReceive={canReceive}
          onApprove={async (id) => {
            await onApprove(id);
            handleRefreshOrder();
          }}
          onReceive={onReceive}
          onDiscard={onDiscard}
          onSubmitApproval={async (id) => {
            await onSubmitApproval?.(id);
            handleRefreshOrder();
          }}
          onSaveDraft={canEditDraft ? handleSaveDraft : undefined}
          isSavingDraft={isSavingDraft}
          onConfirmDelivery={!isViewer ? () => setIsDeliveryModalOpen(true) : undefined}
          onCancelOrder={isAdminOrManager ? handleCancelOrder : undefined}
        />

        <div className="lg:col-span-8 space-y-4">
          <LifecycleStepper steps={lifecycleSteps} />

          <div className="flex border-b border-border/80 text-xs font-semibold bg-surface/60 backdrop-blur-md p-1 rounded-xl gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 py-2 px-3 flex items-center justify-center space-x-2 rounded-lg transition-all duration-150 cursor-pointer ${
                    isActive ? 'bg-sky-500 text-white shadow-sm font-bold' : 'text-slate-400 hover:text-white hover:bg-surface-elevated'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === 'items' && (
            <div className="space-y-4">
              {(canEditDraft || (isAdminOrManager && currentOrder.status === 'pending_approval')) && (
                <div className="p-4 bg-surface border border-emerald-500/30 rounded-2xl shadow-sm space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                    <PackagePlus className="w-4 h-4 text-emerald-400" />
                    <span>{t('procurement.addItemToPo')}</span>
                  </div>
                  <StagingSearchInput
                    items={availableItems}
                    placeholder={t('procurement.scanToAddItemToPo')}
                    onSelectItem={(it) => {
                      setScannedItem(it);
                      setIsItemModalOpen(true);
                    }}
                  />
                </div>
              )}
              <OrderItemsTable items={lineItems} currency={currentOrder.currency || currency} />
            </div>
          )}

          {activeTab === 'invoices' && (
            <POInvoiceMatchingTab
              order={currentOrder}
              onRefresh={handleRefreshOrder}
              isEditable={canEditDraft}
            />
          )}

          {activeTab === 'audit' && <PurchaseOrderAuditTab order={currentOrder} />}
        </div>
      </div>

      <POItemAddModal
        isOpen={isItemModalOpen}
        item={scannedItem}
        currency={currentOrder.currency || currency}
        onClose={() => {
          setIsItemModalOpen(false);
          setScannedItem(null);
        }}
        onAdd={handleAddItem}
      />

      <ConfirmDeliveryModal
        isOpen={isDeliveryModalOpen}
        order={currentOrder}
        onClose={() => setIsDeliveryModalOpen(false)}
        onConfirm={handleConfirmDelivery}
        isSubmitting={isSubmittingDelivery}
      />
    </div>
  );
};
