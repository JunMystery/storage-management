import React from 'react';
import { createPortal } from 'react-dom';
import { ArrowRightLeft, RefreshCw, Trash2, X, CheckSquare } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface AssetBulkActionBarProps {
  selectedCount: number;
  onBulkRelocate: () => void;
  onBulkChangeStatus: () => void;
  onBulkDelete: () => void;
  onClearSelection: () => void;
}

export const AssetBulkActionBar: React.FC<AssetBulkActionBarProps> = ({
  selectedCount,
  onBulkRelocate,
  onBulkChangeStatus,
  onBulkDelete,
  onClearSelection,
}) => {
  const { t } = useI18n();
  const isVisible = selectedCount > 0;

  // Use createPortal to document.body to guarantee viewport-fixed tracking regardless of parent overflow contexts
  return createPortal(
    <aside
      aria-label="Bulk actions bar"
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] transform-gpu pointer-events-auto select-none ${
        isVisible ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-28 opacity-0 scale-90 pointer-events-none'
      }`}
    >
      <div className="flex items-center gap-2.5 px-4 py-2.5 bg-slate-900/95 border border-emerald-500/50 rounded-full shadow-2xl shadow-emerald-950/60 backdrop-blur-xl text-xs font-semibold text-white ring-1 ring-emerald-500/30">
        {/* Count Badge */}
        <div className="flex items-center gap-1.5 pr-2 border-r border-slate-700/80">
          <CheckSquare className="w-4 h-4 text-emerald-400" />
          <span className="font-bold font-mono text-emerald-300 inline-block transition-transform duration-200 scale-110">
            {selectedCount}
          </span>
          <span className="text-slate-300 text-[11px]">{t('modules.assets.selectedCount')}</span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onBulkRelocate}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 active:scale-90 text-white rounded-full transition-transform duration-150 shadow-sm"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>{t('modules.assets.batchRelocate')}</span>
          </button>

          <button
            type="button"
            onClick={onBulkChangeStatus}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 active:scale-90 text-slate-200 border border-slate-700 hover:border-slate-600 rounded-full transition-transform duration-150 shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
            <span>{t('modules.assets.batchChangeStatus')}</span>
          </button>

          <button
            type="button"
            onClick={onBulkDelete}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600/90 hover:bg-rose-600 active:scale-90 text-white rounded-full transition-transform duration-150 shadow-sm"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t('core.common.delete')}</span>
          </button>
        </div>

        {/* Dismiss Button */}
        <button
          type="button"
          onClick={onClearSelection}
          className="p-1 text-slate-400 hover:text-white active:scale-80 hover:bg-slate-800 rounded-full transition ml-0.5"
          title="Clear selection"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </aside>,
    document.body
  );
};
