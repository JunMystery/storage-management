import React from 'react';
import { ArrowLeft, CheckCircle, ShoppingCart } from 'lucide-react';
import { Order, Location } from '../../types';
import { useI18n } from '../../i18n/useI18n';

interface POStagingHeaderProps {
  orders: Order[];
  selectedOrder: Order | null;
  onSelectOrder: (ord: Order) => void;
  locations: Location[];
  batchLocationId: string;
  setBatchLocationId: (id: string) => void;
  onApplyBatchLocation: () => void;
  onBack: () => void;
}

export const POStagingHeader: React.FC<POStagingHeaderProps> = ({
  orders,
  selectedOrder,
  onSelectOrder,
  locations,
  batchLocationId,
  setBatchLocationId,
  onApplyBatchLocation,
  onBack,
}) => {
  const { t, formatDate } = useI18n();

  return (
    <div className="space-y-3 bg-surface border border-border rounded-xl p-4 shadow-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="p-2 rounded-lg bg-surface-elevated hover:bg-slate-700 text-slate-300 transition-colors"
            title={t('procurement.backToProcurement')}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-foreground tracking-tight flex items-center space-x-2">
              <ShoppingCart className="w-5 h-5 text-emerald-400" />
              <span>{t('procurement.poStagingTitle')}</span>
              {selectedOrder && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-mono">
                  {selectedOrder.order_number}
                </span>
              )}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {t('procurement.poStagingSubtitle')}
            </p>
          </div>
        </div>

        {/* PO Selector dropdown */}
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-400 font-medium whitespace-nowrap">
            {t('procurement.selectPOToStage')}:
          </span>
          <select
            value={selectedOrder?.id || ''}
            onChange={(e) => {
              const found = orders.find((o) => o.id === e.target.value);
              if (found) onSelectOrder(found);
            }}
            className="input-field text-xs py-1.5 px-2.5 rounded-lg font-mono bg-background border border-border max-w-xs"
          >
            <option value="">{t('procurement.selectApprovedPO')}</option>
            {orders.map((ord) => (
              <option key={ord.id} value={ord.id}>
                {ord.order_number} ({ord.items?.length || 0} {t('procurement.skusUnit')})
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedOrder && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-border/60 text-xs">
          <div>
            <span className="text-slate-500 block">{t('procurement.vendor')}:</span>
            <span className="font-semibold text-foreground">{selectedOrder.reference_ticket || t('procurement.vendorSupplier')}</span>
          </div>
          <div>
            <span className="text-slate-500 block">{t('procurement.createdDate')}:</span>
            <span className="font-mono text-slate-300">{formatDate(selectedOrder.created_at)}</span>
          </div>
          <div>
            <span className="text-slate-500 block">{t('procurement.fulfillment')}:</span>
            <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
              <CheckCircle className="w-3.5 h-3.5" />
              {selectedOrder.status}
            </span>
          </div>
          {/* Batch apply location */}
          <div className="col-span-2 sm:col-span-1 flex items-center gap-2">
            <select
              value={batchLocationId}
              onChange={(e) => setBatchLocationId(e.target.value)}
              className="input-field text-xs py-1 px-2 rounded-lg bg-background border border-border flex-1"
            >
              <option value="">{t('procurement.targetLocation')}...</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name_path || loc.name}
                </option>
              ))}
            </select>
            <button
              onClick={onApplyBatchLocation}
              disabled={!batchLocationId}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white whitespace-nowrap transition-colors"
              title={t('procurement.applyToAllLines')}
            >
              {t('procurement.batchApplyLocation')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
