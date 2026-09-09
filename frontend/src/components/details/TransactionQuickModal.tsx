import React from 'react';
import { X, ExternalLink, History, ArrowRight, Boxes, Server, Package, User, Clock } from 'lucide-react';
import { useEntityDetail } from './useEntityDetail';
import { StatusBadge } from '../common/StatusBadge';
import { useI18n } from '../../i18n/useI18n';
import { useAppNavigation } from '../../context/NavigationContext';
import { DialogPortal } from '../common/Modal';

export const TransactionQuickModal: React.FC = () => {
  const { activeTransaction, closeDetails, onNavigateToFullTransaction, openAssetDetail, openItemDetail } = useEntityDetail();
  const { navigateToView } = useAppNavigation();
  const { t, formatDateTime } = useI18n();

  if (!activeTransaction) return null;

  const handleOpenFull = () => {
    const id = activeTransaction.id;
    closeDetails();
    onNavigateToFullTransaction?.(id);
    navigateToView('transactions', { searchQuery: id });
  };

  const txDisplayId = activeTransaction.reference_ticket || activeTransaction.id;

  return (
    <DialogPortal isOpen={Boolean(activeTransaction)} onClose={closeDetails}>
      <div className="bg-surface border border-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col animate-modal-pop max-h-[85vh]">
        {/* Modal Header */}
        <div className="p-4 border-b border-border flex items-center justify-between bg-surface-elevated/40 shrink-0">
          <div className="flex items-center space-x-2">
            <History className="w-4 h-4 text-amber-400" />
            <span className="font-mono font-bold text-white text-sm">{txDisplayId}</span>
          </div>
          <button
            onClick={closeDetails}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-3.5 text-xs overflow-y-auto">
          {/* Status & Quantities Summary */}
          <div className="flex items-center justify-between bg-surface-elevated/50 p-2.5 rounded-xl border border-border/60">
            <div className="flex items-center gap-2">
              <StatusBadge status={activeTransaction.movement_type} size="sm" />
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface border border-border text-[11px] font-mono text-slate-300">
                <Boxes className="w-3 h-3 text-amber-400 shrink-0" />
                <span>{activeTransaction.item_count} {t('transactions.entity')}</span>
              </span>
            </div>
            <span className="font-mono font-bold text-sm text-emerald-400">
              +{activeTransaction.total_quantity} {t('transactions.units')}
            </span>
          </div>

          {/* Route & Operator Box */}
          <div className="bg-surface-elevated p-3 rounded-xl border border-border space-y-2">
            <div className="text-[11px] text-slate-300 flex items-center gap-1.5 truncate">
              <span className="text-slate-400 truncate max-w-[150px]">
                {activeTransaction.source_name_path || t('transactions.origin')}
              </span>
              <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
              <span className={activeTransaction.has_multiple_destinations ? 'text-amber-400 font-medium truncate' : 'text-emerald-400 font-medium truncate max-w-[150px]'}>
                {activeTransaction.has_multiple_destinations
                  ? t('transactions.multipleDestinations')
                  : (activeTransaction.dest_name_path || t('transactions.destination'))}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-border/50 pt-2 text-[11px]">
              <div className="flex items-center gap-1.5 text-slate-400">
                <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span className="font-mono text-slate-300 truncate">{formatDateTime(activeTransaction.timestamp)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-400 justify-end">
                <User className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span className="text-slate-300 font-medium truncate">{activeTransaction.user_name || 'System'}</span>
              </div>
            </div>
          </div>

          {/* Manifest Items List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-slate-400 font-semibold text-[11px]">
              <span className="flex items-center gap-1.5">
                <Boxes className="w-3.5 h-3.5 text-amber-400" />
                <span>{t('details.manifestItems')}</span>
              </span>
              <span className="font-mono text-[10px] text-slate-500">
                {activeTransaction.items.length} {t('transactions.entitiesTracked')}
              </span>
            </div>

            <div className="bg-surface-elevated/40 rounded-xl border border-border/70 divide-y divide-border/40 overflow-hidden max-h-48 overflow-y-auto">
              {activeTransaction.items.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="p-2.5 flex items-center justify-between gap-2 hover:bg-surface-elevated/70 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-surface border border-border text-slate-400 shrink-0">
                      {item.asset_id ? t('details.assetEntity') : t('details.consumableEntity')}
                    </span>
                    {item.asset_tag ? (
                      <button
                        type="button"
                        onClick={() => openAssetDetail(item.asset_tag!)}
                        className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-400 hover:underline truncate text-left"
                      >
                        <Server className="w-3 h-3 shrink-0" />
                        <span className="truncate">{item.asset_tag}</span>
                      </button>
                    ) : item.item_sku ? (
                      <button
                        type="button"
                        onClick={() => openItemDetail(item.item_sku!)}
                        className="inline-flex items-center gap-1 font-mono font-semibold text-purple-400 hover:underline truncate text-left"
                      >
                        <Package className="w-3 h-3 shrink-0" />
                        <span className="truncate">{item.item_sku}</span>
                      </button>
                    ) : (
                      <span className="font-mono text-slate-300 truncate">{item.id.slice(0, 8)}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0 font-mono text-[11px]">
                    <span className="font-bold text-emerald-400">
                      {item.quantity > 0 ? `+${item.quantity}` : item.quantity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Optional Notes */}
          {activeTransaction.notes && (
            <div className="p-2.5 rounded-lg bg-surface-elevated/60 border border-border/60 text-[11px] text-slate-400 font-mono">
              <span className="font-semibold text-slate-300">{t('common.notes')}: </span>
              {activeTransaction.notes}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 border-t border-border bg-surface-elevated/40 flex items-center justify-between shrink-0">
          <button
            onClick={closeDetails}
            className="px-3 py-1.5 text-slate-400 hover:text-white text-xs font-semibold"
          >
            {t('details.close')}
          </button>
          <button
            onClick={handleOpenFull}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
          >
            <span>{t('transactions.viewFullHistory')}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </DialogPortal>
  );
};
