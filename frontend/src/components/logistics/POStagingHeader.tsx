import React from 'react';
import { ArrowLeft, CheckCircle, ShoppingCart } from 'lucide-react';
import { Order, Location } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { ComboBox } from '../common/ComboBox';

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
          <div className="w-56 sm:w-64">
            <ComboBox
              size="sm"
              value={selectedOrder?.id || ''}
              onChange={(val) => {
                const found = orders.find((o) => o.id === val);
                if (found) onSelectOrder(found);
              }}
              options={orders.map((ord) => ({
                value: ord.id,
                label: ord.order_number,
                sublabel: `${ord.items?.length || 0} ${t('procurement.skusUnit')}`,
              }))}
              placeholder={t('procurement.selectApprovedPO')}
            />
          </div>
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
            <div className="flex-1 min-w-[130px]">
              <ComboBox
                size="sm"
                value={batchLocationId}
                onChange={setBatchLocationId}
                options={locations.map((loc) => ({
                  value: loc.id,
                  label: loc.name_path || loc.name,
                }))}
                placeholder={`${t('procurement.targetLocation')}...`}
              />
            </div>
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
