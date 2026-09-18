import React from 'react';
import { ArrowRightLeft, Tag, Trash2, X, CheckSquare } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface UnifiedBulkActionBarProps {
  selectedAssetsCount: number;
  selectedConsumablesCount: number;
  onClearSelection: () => void;
  onBulkDelete: () => void;
  onBulkRelocate: () => void;
  onBulkChangeStatus: () => void;
}

export const UnifiedBulkActionBar: React.FC<UnifiedBulkActionBarProps> = ({
  selectedAssetsCount,
  selectedConsumablesCount,
  onClearSelection,
  onBulkDelete,
  onBulkRelocate,
  onBulkChangeStatus,
}) => {
  const { t } = useI18n();
  const totalSelected = selectedAssetsCount + selectedConsumablesCount;

  if (totalSelected === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-surface/95 backdrop-blur-md border border-border shadow-2xl rounded-2xl px-4 py-2.5 flex items-center space-x-3 text-xs animate-slideUp">
      {/* Selected Counter */}
      <div className="flex items-center space-x-2 border-r border-border pr-3 font-medium">
        <CheckSquare className="w-4 h-4 text-emerald-400" />
        <span className="text-foreground">
          {t('assets.bulkSelected')}{' '}
          <strong className="text-emerald-400 font-mono">{totalSelected}</strong>{' '}
          {t('assets.bulkSelectedItems')}
        </span>
        <span className="text-[11px] text-slate-400">
          {t('assets.bulkSelectedBreakdown')
            .replace('{assets}', String(selectedAssetsCount))
            .replace('{consumables}', String(selectedConsumablesCount))}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-2">
        {selectedAssetsCount > 0 && (
          <>
            <button
              type="button"
              onClick={onBulkRelocate}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface border border-border text-slate-200 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-cyan-400" />
              <span>{t('nav.dispatch')}</span>
            </button>

            <button
              type="button"
              onClick={onBulkChangeStatus}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface border border-border text-slate-200 hover:text-white transition-colors cursor-pointer"
            >
              <Tag className="w-3.5 h-3.5 text-amber-400" />
              <span>{t('common.status')}</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={onBulkDelete}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 hover:text-rose-300 transition-colors cursor-pointer font-semibold"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{t('common.delete')} ({totalSelected})</span>
        </button>

        <button
          type="button"
          onClick={onClearSelection}
          title={t('common.clearSelection')}
          className="p-1.5 rounded-lg text-slate-400 hover:text-foreground hover:bg-surface-elevated transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
