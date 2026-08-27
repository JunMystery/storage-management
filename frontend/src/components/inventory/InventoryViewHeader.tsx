import React from 'react';
import { Package, Plus, RefreshCw, PackagePlus, PackageMinus, FileSpreadsheet } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface InventoryViewHeaderProps {
  itemCount: number;
  onOpenIntake: () => void;
  onOpenIssue: () => void;
  onOpenBatch: () => void;
  onOpenCreate: () => void;
  onRefresh: () => void;
}

export const InventoryViewHeader: React.FC<InventoryViewHeaderProps> = ({
  itemCount,
  onOpenIntake,
  onOpenIssue,
  onOpenBatch,
  onOpenCreate,
  onRefresh,
}) => {
  const { t } = useI18n();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
      <div className="flex items-center space-x-2.5">
        <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <Package className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-base font-bold text-foreground">
              {t('modules.inventory.title')}
            </h1>
            <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-surface-elevated text-emerald-400 border border-border">
              {itemCount}
            </span>
          </div>
          <p className="text-[11px] text-slate-400">
            {t('modules.inventory.subtitle')}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={onOpenIntake}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow transition active:scale-95"
        >
          <PackagePlus className="w-4 h-4" />
          <span>{t('modules.inventory.intakeStock')}</span>
        </button>

        <button
          onClick={onOpenIssue}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow transition active:scale-95"
        >
          <PackageMinus className="w-4 h-4" />
          <span>{t('modules.inventory.issueParts')}</span>
        </button>

        <button
          onClick={onOpenBatch}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface text-foreground border border-border text-xs font-semibold transition"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
          <span>{t('modules.inventory.batchImport')}</span>
        </button>

        <button
          onClick={onOpenCreate}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface text-foreground border border-border text-xs font-semibold transition"
        >
          <Plus className="w-4 h-4 text-emerald-400" />
          <span>{t('modules.inventory.addPart')}</span>
        </button>

        <button
          onClick={onRefresh}
          title={t('core.common.refresh')}
          className="p-1.5 rounded-xl bg-surface-elevated hover:bg-surface text-slate-400 hover:text-foreground border border-border transition"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
