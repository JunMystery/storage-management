import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDownToLine, AlertCircle } from 'lucide-react';
import { Order, Location } from '../../types';
import { api, BatchPOIntakeRequest } from '../../lib/api';
import { useI18n } from '../../i18n/useI18n';
import { useAppNavigation } from '../../context/NavigationContext';
import { POStagingHeader } from '../../components/logistics/POStagingHeader';
import { POStagingTable, StagedLineItem } from '../../components/logistics/POStagingTable';
import { POSerialAllocationModal } from '../../components/logistics/POSerialAllocationModal';
import { SYSTEM_STAGING_LOCATION_ID } from '../../components/procurement/staging/stagingDataTransform';

export const POStagingView: React.FC = () => {
  const { t, formatCurrency } = useI18n();
  const { navigateToView, consumePendingFilters, setSubBreadcrumb } = useAppNavigation();

  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [stagingLocation, setStagingLocation] = useState<Location | null>(null);
  const [stagedLines, setStagedLines] = useState<StagedLineItem[]>([]);
  const [activeSerialIndex, setActiveSerialIndex] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const label = selectedOrder
      ? `${t('nav.poStaging')} (${selectedOrder.order_number})`
      : t('nav.poStaging');
    setSubBreadcrumb({
      label,
      onBack: () => navigateToView('procurement'),
    });
    return () => {
      setSubBreadcrumb(null);
    };
  }, [selectedOrder, setSubBreadcrumb, t, navigateToView]);

  const handleSelectOrder = async (ord: Order) => {
    try {
      const full = await api.getOrder(ord.id);
      setSelectedOrder(full || ord);
    } catch {
      setSelectedOrder(ord);
    }
  };

  useEffect(() => {
    const initData = async () => {
      try {
        const [ordersRes, locsRes] = await Promise.all([
          api.listOrders('inbound_po'),
          api.listLocations().catch(() => []),
        ]);
        const eligibleOrders = (ordersRes || []).filter(
          (o) => o.status === 'approved' || o.status === 'in_progress'
        );
        setOrders(eligibleOrders);
        const locList = locsRes || [];
        const sysStg = locList.find((l) => l.id === SYSTEM_STAGING_LOCATION_ID) || null;
        setStagingLocation(sysStg);

        const pending = consumePendingFilters();
        const targetId = pending?.orderId || (eligibleOrders.length > 0 ? eligibleOrders[0].id : null);
        if (targetId) {
          try {
            const full = await api.getOrder(targetId);
            setSelectedOrder(full || eligibleOrders.find((o) => o.id === targetId) || null);
          } catch {
            const fallback = eligibleOrders.find((o) => o.id === targetId) || null;
            if (fallback) setSelectedOrder(fallback);
          }
        }
      } catch (err: any) {
        setNotification({ type: 'error', message: err?.message || 'Failed to initialize staging view' });
      }
    };
    initData();
  }, []);

  useEffect(() => {
    if (!selectedOrder || !selectedOrder.items) {
      setStagedLines([]);
      return;
    }
    const lines: StagedLineItem[] = selectedOrder.items.map((it) => {
      const remaining = Math.max(0, it.quantity_requested - it.quantity_fulfilled);
      const isSerialized = Boolean(it.is_serialized);
      const preSerials = (it.serial_numbers || []).slice(it.quantity_fulfilled, it.quantity_requested);
      const serials = isSerialized
        ? (preSerials.length === remaining ? preSerials : Array.from({ length: remaining }, (_, i) => preSerials[i] || `SN-${Date.now().toString().slice(-4)}-${i + 1}`))
        : [];
      return {
        orderItemId: it.id,
        itemId: it.item_id,
        sku: it.item_sku || it.item_name || 'SKU',
        name: it.item_name || '',
        isSerialized,
        orderedQty: it.quantity_requested,
        fulfilledQty: it.quantity_fulfilled,
        receivingQty: remaining,
        targetLocationId: SYSTEM_STAGING_LOCATION_ID,
        serials,
        unitPrice: it.unit_price || 0,
      };
    });
    setStagedLines(lines);
  }, [selectedOrder]);

  const handleUpdateQuantity = (idx: number, qty: number) => {
    setStagedLines((prev) => {
      const updated = [...prev];
      const target = updated[idx];
      const clamped = Math.max(0, Math.min(target.orderedQty - target.fulfilledQty, qty));
      const serials = target.isSerialized && target.serials.length !== clamped
        ? Array.from({ length: clamped }, (_, i) => target.serials[i] || `SN-${Date.now().toString().slice(-4)}-${i + 1}`)
        : target.serials;
      updated[idx] = { ...target, receivingQty: clamped, serials };
      return updated;
    });
  };

  const handleSaveSerials = (serials: string[]) => {
    if (activeSerialIndex !== null) {
      setStagedLines((prev) => prev.map((l, i) => (i === activeSerialIndex ? { ...l, serials, receivingQty: serials.length } : l)));
      setActiveSerialIndex(null);
    }
  };

  const handleUpdateLineSerials = (idx: number, serials: string[]) => {
    setStagedLines((prev) =>
      prev.map((l, i) => (i === idx ? { ...l, serials } : l))
    );
  };

  const linesToReceive = useMemo(() => stagedLines.filter((l) => l.receivingQty > 0), [stagedLines]);
  const totalReceivingCount = linesToReceive.reduce((acc, l) => acc + l.receivingQty, 0);
  const totalReceivingValue = linesToReceive.reduce((acc, l) => acc + l.receivingQty * l.unitPrice, 0);

  const validationError = useMemo(() => {
    if (linesToReceive.length === 0) return t('procurement.noLineItems');
    for (const l of linesToReceive) {
      if (l.isSerialized && l.serials.length !== l.receivingQty) {
        return `${l.sku}: ${t('procurement.configureSerials')} (${l.serials.length}/${l.receivingQty})`;
      }
      if (!l.isSerialized && l.serials.length > l.receivingQty) {
        return t('procurement.serialCountExceeded', { sku: l.sku, serials: l.serials.length, qty: l.receivingQty });
      }
    }
    return null;
  }, [linesToReceive, t]);

  const handleConfirmIntake = async () => {
    if (!selectedOrder || validationError) return;
    setIsSubmitting(true);
    try {
      const payload: BatchPOIntakeRequest = {
        order_id: selectedOrder.id,
        notes: `PO Staging Inbound Receipt for ${selectedOrder.order_number}`,
        lines: linesToReceive.map((l) => ({
          order_item_id: l.orderItemId,
          item_sku: l.sku,
          quantity: l.receivingQty,
          target_location_id: SYSTEM_STAGING_LOCATION_ID,
          serial_numbers: l.serials.length > 0 ? l.serials.map((s) => s.trim()).filter(Boolean) : undefined,
          asset_tag_prefix: 'AST',
        })),
      };

      const res = await api.batchIntakePO(selectedOrder.id, payload);
      setShowConfirmDialog(false);
      setNotification({ type: 'success', message: `${t('procurement.intakeSuccess')} (${res.received_items_count} items)` });
      setTimeout(() => navigateToView('procurement'), 1800);
    } catch (err: any) {
      setNotification({ type: 'error', message: err?.message || t('procurement.intakeSubmitError') });
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeModalLine = activeSerialIndex !== null ? stagedLines[activeSerialIndex] : null;

  return (
    <div className="space-y-4">
      {notification && (
        <div className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between border ${
          notification.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
        }`}>
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)} className="underline ml-4 text-[11px]">{t('common.dismiss')}</button>
        </div>
      )}

      <POStagingHeader
        orders={orders}
        selectedOrder={selectedOrder}
        onSelectOrder={handleSelectOrder}
        stagingLocation={stagingLocation}
        onBack={() => navigateToView('procurement')}
      />

      <POStagingTable
        lines={stagedLines}
        stagingLocation={stagingLocation}
        currency={selectedOrder?.currency}
        onUpdateQuantity={handleUpdateQuantity}
        onOpenSerialModal={(idx) => setActiveSerialIndex(idx)}
        onUpdateLineSerials={handleUpdateLineSerials}
      />

      {/* Action Footer */}
      {selectedOrder && stagedLines.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-xl p-4 shadow-md">
          <div className="text-xs space-y-0.5">
            <div className="text-slate-400">
              {t('procurement.totalUnits')}: <span className="font-bold text-foreground font-mono">{totalReceivingCount}</span> ({linesToReceive.length} {t('procurement.itemsCount')})
            </div>
            <div className="text-slate-500">
              {t('procurement.stagedValuation')}: <span className="font-semibold text-emerald-400 font-mono">{formatCurrency(totalReceivingValue, selectedOrder?.currency || 'USD')}</span>
            </div>
            {validationError && (
              <div className="text-amber-400 flex items-center gap-1 font-semibold pt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{validationError}</span>
              </div>
            )}
          </div>

          <button
            onClick={() => setShowConfirmDialog(true)}
            disabled={!!validationError || isSubmitting}
            className="flex items-center justify-center space-x-2 px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white shadow-lg shadow-emerald-900/30 transition-all"
          >
            <ArrowDownToLine className="w-4 h-4" />
            <span>{isSubmitting ? t('common.loading') : t('procurement.finalizeInbound')}</span>
          </button>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmDialog && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in">
          <div className="bg-surface border border-border rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl space-y-4">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <ArrowDownToLine className="w-5 h-5 text-emerald-400" />
              <span>{t('procurement.confirmIntakeTitle')}</span>
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {t('procurement.confirmIntakePrompt')}
            </p>
            <div className="p-3 bg-surface-elevated rounded-xl border border-border/60 text-xs space-y-1">
              <div>{t('procurement.orderNumber')}: <span className="font-mono font-bold text-foreground">{selectedOrder?.order_number}</span></div>
              <div>{t('procurement.totalUnits')}: <span className="font-mono font-bold text-emerald-400">{totalReceivingCount}</span></div>
              <div>{t('procurement.totalCost')}: <span className="font-mono font-bold text-slate-200">{formatCurrency(totalReceivingValue, selectedOrder?.currency || 'USD')}</span></div>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setShowConfirmDialog(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-surface-elevated hover:bg-slate-700 text-slate-300"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleConfirmIntake}
                disabled={isSubmitting}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow"
              >
                {isSubmitting ? t('common.loading') : t('common.confirm')}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Serial Numbers Modal */}
      {activeModalLine && (
        <POSerialAllocationModal
          isOpen={activeSerialIndex !== null}
          onClose={() => setActiveSerialIndex(null)}
          skuName={activeModalLine.name || activeModalLine.sku}
          expectedUnits={activeModalLine.receivingQty}
          initialSerials={activeModalLine.serials}
          onSaveSerials={handleSaveSerials}
        />
      )}
    </div>
  );
};
