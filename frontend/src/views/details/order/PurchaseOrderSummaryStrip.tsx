import React, { useMemo } from 'react';
import { Order } from '../../../types';
import { useI18n } from '../../../i18n/useI18n';
import { LocationBreadcrumbDisplay } from '../../../components/common/LocationBreadcrumbDisplay';
import { ComboBox } from '../../../components/common/ComboBox';
import { LifecycleStepper, LifecycleStep, StepState } from '../../../components/common/LifecycleStepper';
import { Lock, MapPin, DollarSign, Tag, TrendingUp, Coins } from 'lucide-react';

interface PurchaseOrderSummaryStripProps {
  order: Order;
  totalValuation: number;
  fulfillPct: number;
  totalFulfilled: number;
  totalRequested: number;
  selectedCurrency?: string;
  onCurrencyChange?: (c: string) => void;
  vendorPoNumber?: string;
  onVendorPoNumberChange?: (v: string) => void;
}

export const PurchaseOrderSummaryStrip: React.FC<PurchaseOrderSummaryStripProps> = ({
  order,
  totalValuation,
  fulfillPct,
  totalFulfilled,
  totalRequested,
  selectedCurrency,
  onCurrencyChange,
  vendorPoNumber,
  onVendorPoNumberChange,
}) => {
  const { t, formatCurrency } = useI18n();
  const isDraft = order.status === 'draft';

  const lifecycleSteps: LifecycleStep[] = useMemo(() => {
    const statusOrder: Record<string, number> = {
      draft: 0,
      pending_approval: 1,
      approved: 2,
      in_progress: 3,
      completed: 4,
    };
    const curIdx = statusOrder[order.status] ?? 0;
    const getStatus = (idx: number): StepState =>
      order.status === 'cancelled'
        ? 'cancelled'
        : curIdx > idx
        ? 'completed'
        : curIdx === idx
        ? 'current'
        : 'upcoming';

    return [
      { label: t('lifecycle.draft'), status: getStatus(0) },
      { label: t('lifecycle.approval'), status: getStatus(1) },
      { label: t('lifecycle.ordered'), status: getStatus(2) },
      { label: t('lifecycle.receiving'), status: getStatus(3) },
      { label: t('lifecycle.completed'), status: getStatus(4) },
    ];
  }, [order.status, t]);

  return (
    <div className="bg-surface border border-border rounded-xl p-3 shadow-xs space-y-2.5 w-full">
      {/* 1. Mini Stepper */}
      <LifecycleStepper steps={lifecycleSteps} variant="compact" />

      {/* 2. Flat Divide Strip: 5 Metrics */}
      <div className="border-t border-border/60 pt-2">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-border/60">
          {/* Total Valuation */}
          <div className="px-3 py-1 space-y-0.5">
            <div className="flex items-center gap-1.5 text-slate-400">
              <DollarSign className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="text-[10px] uppercase font-bold tracking-wider">{t('procurement.totalCost')}</span>
            </div>
            <div className="font-mono font-bold text-sm text-emerald-400 truncate">
              {formatCurrency(totalValuation, selectedCurrency || order.currency || 'USD')}
            </div>
          </div>

          {/* Currency Selector */}
          <div className="px-3 py-1 space-y-0.5">
            <div className="flex items-center gap-1.5 text-slate-400">
              <Coins className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="text-[10px] uppercase font-bold tracking-wider">{t('procurement.currency')}</span>
            </div>
            <div>
              {isDraft && onCurrencyChange ? (
                <ComboBox
                  value={selectedCurrency || order.currency || 'USD'}
                  onChange={(val) => onCurrencyChange(val)}
                  options={[
                    { value: 'USD', label: t('procurement.currencyUsd') },
                    { value: 'VND', label: t('procurement.currencyVnd') },
                  ]}
                  searchable={false}
                  size="sm"
                  className="font-mono font-bold"
                />
              ) : (
                <div
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-elevated border border-border text-xs font-mono font-bold text-slate-300"
                  title={t('procurement.currencyLockedAfterApproval')}
                >
                  <Lock className="w-3 h-3 text-amber-400 shrink-0" />
                  <span>{order.currency || 'USD'}</span>
                </div>
              )}
            </div>
          </div>

          {/* Vendor PO Reference */}
          <div className="px-3 py-1 space-y-0.5">
            <div className="flex items-center gap-1.5 text-slate-400">
              <Tag className="w-3 h-3 text-sky-400 shrink-0" />
              <span className="text-[10px] uppercase font-bold tracking-wider">{t('procurement.vendorPoNumber')}</span>
            </div>
            <div>
              {isDraft && onVendorPoNumberChange ? (
                <input
                  type="text"
                  value={vendorPoNumber ?? order.vendor_po_number ?? ''}
                  onChange={(e) => onVendorPoNumberChange(e.target.value)}
                  placeholder={t('procurement.vendorPoPlaceholder')}
                  className="input-field text-xs py-1 px-2 w-full font-mono rounded bg-background border border-border focus:border-emerald-500"
                />
              ) : (
                <div
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-elevated border border-border text-xs font-mono text-slate-300"
                  title={t('procurement.vendorPoLocked')}
                >
                  <Lock className="w-3 h-3 text-amber-400 shrink-0" />
                  <span className="font-semibold truncate">{order.vendor_po_number || '—'}</span>
                </div>
              )}
            </div>
          </div>

          {/* Fulfillment Progress */}
          <div className="px-3 py-1 space-y-0.5">
            <div className="flex items-center gap-1.5 text-slate-400">
              <TrendingUp className="w-3 h-3 text-sky-400 shrink-0" />
              <span className="text-[10px] uppercase font-bold tracking-wider">{t('details.fulfillProgress')}</span>
            </div>
            <div className="font-mono font-bold text-xs text-sky-400 truncate">
              {fulfillPct}% <span className="text-[11px] font-normal text-slate-400">({totalFulfilled}/{totalRequested})</span>
            </div>
          </div>

          {/* Target Location */}
          <div className="px-3 py-1 space-y-0.5 col-span-2 sm:col-span-1">
            <div className="flex items-center gap-1.5 text-slate-400">
              <MapPin className="w-3 h-3 text-indigo-400 shrink-0" />
              <span className="text-[10px] uppercase font-bold tracking-wider">{t('procurement.targetLocation')}</span>
            </div>
            <div className="text-xs truncate">
              <LocationBreadcrumbDisplay locationId={order.target_location_id} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
