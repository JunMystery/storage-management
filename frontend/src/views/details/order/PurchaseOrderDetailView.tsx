import React, { useState, useEffect } from 'react';
import { Order, Item, OrderItem } from '../../../types';
import { api } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import { OrderItemsTable } from '../OrderItemsTable';
import { POItemSearchInput } from './POItemSearchInput';
import { POItemAddModal } from './POItemAddModal';
import { PurchaseOrderSummaryStrip } from './PurchaseOrderSummaryStrip';
import { POTabsBar } from './POTabsBar';
import { POInvoiceMatchingTab } from './POInvoiceMatchingTab';
import { PurchaseOrderAuditTab } from './PurchaseOrderAuditTab';
import { ConfirmDeliveryModal } from '../../../components/procurement/ConfirmDeliveryModal';
import { PODetailHeader, calculatePOTotals } from './PODetailHeader';
import { PackagePlus } from 'lucide-react';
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
  const canReceive = !isViewer && currentOrder.status === 'in_progress';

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

  const handleRefreshOrder = async () => {
    try {
      const fresh = await api.getOrder(currentOrder.id);
      if (fresh) {
        setCurrentOrder(fresh);
        onUpdateOrder?.(fresh);
      }
    } catch {}
  };

  const lineItems = currentOrder.items || [];
  const { totalRequested, totalFulfilled, fulfillPct, totalValuation } = calculatePOTotals(lineItems);

  return (
    <div className="space-y-4 animate-in fade-in duration-200 w-full">
      {/* 1. Header with Breadcrumbs & Action Buttons & Stepper */}
      <PODetailHeader
        order={currentOrder}
        onBack={onBack}
        onSaveDraft={canEditDraft ? handleSaveDraft : undefined}
        isSavingDraft={isSavingDraft}
        canSubmitApproval={canSubmitApproval}
        onSubmitApproval={async (id) => {
          await onSubmitApproval?.(id);
          handleRefreshOrder();
        }}
        canDiscard={canDiscard}
        onDiscard={onDiscard}
        canApprove={canApprove}
        onApprove={async (id) => {
          await onApprove(id);
          handleRefreshOrder();
        }}
        canReceive={canReceive}
        onReceive={onReceive}
        onConfirmDelivery={!isViewer ? () => setIsDeliveryModalOpen(true) : undefined}
        onCancelOrder={isAdminOrManager ? handleCancelOrder : undefined}
      />

      {/* 2. 100% Full-Width Summary Metrics Strip */}
      <PurchaseOrderSummaryStrip
        order={currentOrder}
        totalValuation={totalValuation}
        fulfillPct={fulfillPct}
        totalFulfilled={totalFulfilled}
        totalRequested={totalRequested}
        selectedCurrency={currency}
        onCurrencyChange={setCurrency}
        vendorPoNumber={vendorPoNumber}
        onVendorPoNumberChange={setVendorPoNumber}
      />

      {/* 3. Tab Bar (Items, Invoices, Audit) */}
      <POTabsBar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        itemsCount={lineItems.length}
        invoicesCount={(currentOrder.invoices || []).length}
      />

      {/* 4. Active Tab Content (100% Full Width) */}
      <div className="space-y-4 w-full">
        {activeTab === 'items' && (
          <div className="space-y-4 w-full">
            {(canEditDraft || (isAdminOrManager && currentOrder.status === 'pending_approval')) && (
              <div className="p-4 bg-surface border border-emerald-500/30 rounded-2xl shadow-xs space-y-2.5 w-full">
                <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                  <PackagePlus className="w-4 h-4 text-emerald-400" />
                  <span>{t('procurement.addItemToPo')}</span>
                </div>
                <POItemSearchInput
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

      {/* Modals */}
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
