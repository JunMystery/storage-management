import React, { useState, useEffect } from 'react';
import { ArrowLeft, Inbox, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { Item, Location, Order } from '../../types';
import { api } from '../../lib/api';
import { useI18n } from '../../i18n/useI18n';
import { useAppNavigation } from '../../context/NavigationContext';
import { StagingSearchInput } from '../../components/procurement/staging/StagingSearchInput';
import { StagingItemDetailModal, StagedCartItem } from '../../components/procurement/staging/StagingItemDetailModal';
import { StagingCartTable } from '../../components/procurement/staging/StagingCartTable';
import { StagingSummaryCard } from '../../components/procurement/staging/StagingSummaryCard';
import { StagingConfirmModal } from '../../components/procurement/staging/StagingConfirmModal';

export const StagingIntakeView: React.FC = () => {
  const { t } = useI18n();
  const { navigateToView } = useAppNavigation();

  const [items, setItems] = useState<Item[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [stagedLines, setStagedLines] = useState<StagedCartItem[]>([]);

  // Dialog states
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [editingLine, setEditingLine] = useState<StagedCartItem | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState<boolean>(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState<boolean>(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [itemsRes, locsRes, ordersRes] = await Promise.all([
        api.listItems(),
        api.listLocations(),
        api.listOrders(),
      ]);
      setItems(itemsRes || []);
      setLocations(locsRes || []);
      setOrders(ordersRes || []);
    } catch (err: any) {
      setNotification({ type: 'error', message: err?.message || 'Failed to load master data' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectItem = (item: Item) => {
    setSelectedItem(item);
    setEditingLine(null);
    setDetailModalOpen(true);
  };

  const handleEditLine = (line: StagedCartItem) => {
    const originalItem = items.find((it) => it.id === line.itemId || it.sku === line.sku) || null;
    setSelectedItem(originalItem);
    setEditingLine(line);
    setDetailModalOpen(true);
  };

  const handleAddOrUpdateLine = (newLine: StagedCartItem) => {
    setStagedLines((prev) => {
      const idx = prev.findIndex((l) => l.id === newLine.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = newLine;
        return copy;
      }
      return [newLine, ...prev];
    });
    setDetailModalOpen(false);
    setSelectedItem(null);
    setEditingLine(null);
  };

  const handleRemoveLine = (lineId: string) => {
    setStagedLines((prev) => prev.filter((l) => l.id !== lineId));
  };

  const handleConfirmCommit = async (notes: string) => {
    if (stagedLines.length === 0) return;
    try {
      setIsSubmitting(true);
      const targetLoc = locations[0]?.id || '';
      for (const line of stagedLines) {
        await api.intakeItemStock(
          line.itemId,
          line.targetLocationId || targetLoc,
          line.quantity,
          notes || `Staging dock receipt for ${line.sku}`,
          selectedOrderId ? `PO-${selectedOrderId}` : undefined
        );
      }
      setNotification({ type: 'success', message: t('procurement.stagingSavedSuccess') });
      setStagedLines([]);
      setConfirmModalOpen(false);
      loadData();
    } catch (err: any) {
      setNotification({ type: 'error', message: err?.message || 'Failed to commit staging batch' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Banner & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-2xl p-4 shadow-md backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigateToView('procurement')}
            className="p-2 rounded-xl bg-surface-elevated border border-border text-slate-400 hover:text-foreground hover:bg-surface transition-colors"
            title={t('procurement.backToProcurement')}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Inbox className="w-5 h-5 text-emerald-400" />
              <span>{t('procurement.stagingDockTitle')}</span>
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">{t('procurement.stagingDockSubtitle')}</p>
          </div>
        </div>

        <button
          onClick={loadData}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-surface-elevated hover:bg-surface border border-border text-slate-300 hover:text-foreground transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>{t('common.refresh')}</span>
        </button>
      </div>

      {/* Notification banner */}
      {notification && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between text-xs animate-in fade-in duration-200 ${
            notification.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-slate-400 hover:text-foreground ml-2">✕</button>
        </div>
      )}

      {/* Step 1: Scan & Search Input Bar */}
      <StagingSearchInput
        items={items}
        onSelectItem={handleSelectItem}
        isLoading={isLoading}
      />

      {/* Step 2: Staged Queue Data Table */}
      <StagingCartTable
        lines={stagedLines}
        onEditLine={handleEditLine}
        onRemoveLine={handleRemoveLine}
      />

      {/* Step 3: Summary Totals & Save Actions */}
      <StagingSummaryCard
        lines={stagedLines}
        onCommit={() => setConfirmModalOpen(true)}
        onClear={() => setStagedLines([])}
        isSubmitting={isSubmitting}
      />

      {/* Item Detail Configuration Dialog */}
      <StagingItemDetailModal
        isOpen={detailModalOpen}
        item={selectedItem}
        editingLine={editingLine}
        locations={locations}
        defaultLocationId={locations[0]?.id}
        onClose={() => {
          setDetailModalOpen(false);
          setSelectedItem(null);
          setEditingLine(null);
        }}
        onAdd={handleAddOrUpdateLine}
      />

      {/* Batch Commit Confirmation Dialog */}
      <StagingConfirmModal
        isOpen={confirmModalOpen}
        lines={stagedLines}
        orders={orders}
        selectedOrderId={selectedOrderId}
        onSelectOrderId={setSelectedOrderId}
        onClose={() => setConfirmModalOpen(false)}
        onConfirm={handleConfirmCommit}
        isSubmitting={isSubmitting}
      />
    </div>
  );
};
