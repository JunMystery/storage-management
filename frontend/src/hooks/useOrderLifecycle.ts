import { useState, useCallback } from 'react';
import { Order } from '../types';
import { api } from '../lib/api';
import { useI18n } from '../i18n/useI18n';
import { dialog } from '../context/DialogContext';

interface UseOrderLifecycleOptions {
  onRefresh: () => Promise<void>;
  onSelectOrder?: (ord: Order | null) => void;
}

export function useOrderLifecycle({ onRefresh, onSelectOrder }: UseOrderLifecycleOptions) {
  const { t } = useI18n();
  const [deliveryModalOrder, setDeliveryModalOrder] = useState<Order | null>(null);
  const [isDelivering, setIsDelivering] = useState(false);

  const handleApprove = useCallback(async (orderId: string) => {
    try {
      const updated = await api.approveOrder(orderId);
      onSelectOrder?.(updated);
      await onRefresh();
    } catch (err: any) {
      dialog.alert(err?.message || 'Failed to approve order', 'error');
    }
  }, [onRefresh, onSelectOrder]);

  const handleReject = useCallback(async (orderId: string, reason?: string) => {
    try {
      await api.rejectOrder(orderId, reason);
      onSelectOrder?.(null);
      await onRefresh();
    } catch (err: any) {
      dialog.alert(err?.message || 'Failed to reject order', 'error');
    }
  }, [onRefresh, onSelectOrder]);

  const handleDiscard = useCallback(async (orderId: string) => {
    try {
      await api.deleteOrder(orderId);
      onSelectOrder?.(null);
      await onRefresh();
    } catch (err: any) {
      dialog.alert(err?.message || 'Failed to discard draft PO', 'error');
    }
  }, [onRefresh, onSelectOrder]);

  const handleSubmitApproval = useCallback(async (orderId: string) => {
    try {
      const updated = await api.submitOrderForApproval(orderId);
      onSelectOrder?.(updated);
      await onRefresh();
    } catch (err: any) {
      dialog.alert(err?.message || 'Failed to submit PO for approval', 'error');
    }
  }, [onRefresh, onSelectOrder]);

  const handleCancel = useCallback(async (order: Order) => {
    const promptMsg = `${t('procurement.cancelOrderConfirm')} (${order.order_number})\n${t('procurement.cancelReasonPrompt')}`;
    const reason = await dialog.prompt(promptMsg);
    if (reason === null) return;
    try {
      await api.cancelOrder(order.id, reason || undefined);
      onSelectOrder?.(null);
      await onRefresh();
    } catch (err: any) {
      dialog.alert(err?.message || 'Failed to cancel order', 'error');
    }
  }, [onRefresh, onSelectOrder, t]);

  const handleConfirmDelivery = useCallback(async (orderId: string) => {
    try {
      setIsDelivering(true);
      const updated = await api.confirmOrderDelivery(orderId);
      onSelectOrder?.(updated);
      setDeliveryModalOrder(null);
      await onRefresh();
    } catch (err: any) {
      dialog.alert(err?.message || 'Failed to confirm delivery', 'error');
    } finally {
      setIsDelivering(false);
    }
  }, [onRefresh, onSelectOrder]);

  const handleBulkApprove = useCallback(async (ids: string[]) => {
    const ok = await dialog.confirm(t('procurement.bulkApproveConfirm', { count: String(ids.length) }));
    if (!ok) return;
    try {
      await Promise.all(ids.map((id) => api.approveOrder(id)));
      await onRefresh();
    } catch (err: any) {
      dialog.alert(err?.message || 'Bulk approve failed', 'error');
    }
  }, [onRefresh, t]);

  const handleBulkReject = useCallback(async (ids: string[]) => {
    const reason = await dialog.prompt(t('procurement.rejectReasonPrompt'));
    if (reason === null) return;
    try {
      await Promise.all(ids.map((id) => api.rejectOrder(id, reason || undefined)));
      await onRefresh();
    } catch (err: any) {
      dialog.alert(err?.message || 'Bulk reject failed', 'error');
    }
  }, [onRefresh, t]);

  const handleBulkConfirmDelivery = useCallback(async (ids: string[]) => {
    const ok = await dialog.confirm(t('procurement.bulkConfirmDeliveryConfirm', { count: String(ids.length) }));
    if (!ok) return;
    try {
      await Promise.all(ids.map((id) => api.confirmOrderDelivery(id)));
      await onRefresh();
    } catch (err: any) {
      dialog.alert(err?.message || 'Bulk confirm delivery failed', 'error');
    }
  }, [onRefresh, t]);

  const handleBulkCancel = useCallback(async (ids: string[]) => {
    const reason = await dialog.prompt(t('procurement.cancelReasonPrompt'));
    if (reason === null) return;
    try {
      await Promise.all(ids.map((id) => api.cancelOrder(id, reason || undefined)));
      await onRefresh();
    } catch (err: any) {
      dialog.alert(err?.message || 'Bulk cancel failed', 'error');
    }
  }, [onRefresh, t]);

  const handleBulkDiscard = useCallback(async (ids: string[]) => {
    const ok = await dialog.confirm(t('procurement.bulkDiscardConfirm', { count: String(ids.length) }), 'danger');
    if (!ok) return;
    try {
      await Promise.all(ids.map((id) => api.deleteOrder(id)));
      await onRefresh();
    } catch (err: any) {
      dialog.alert(err?.message || 'Bulk discard failed', 'error');
    }
  }, [onRefresh, t]);

  return {
    deliveryModalOrder,
    setDeliveryModalOrder,
    isDelivering,
    handleApprove,
    handleReject,
    handleDiscard,
    handleSubmitApproval,
    handleCancel,
    handleConfirmDelivery,
    handleBulkApprove,
    handleBulkReject,
    handleBulkConfirmDelivery,
    handleBulkCancel,
    handleBulkDiscard,
  };
}
