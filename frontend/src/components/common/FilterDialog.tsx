import React from 'react';
import { Filter, RotateCcw, Check } from 'lucide-react';
import { Modal } from './Modal';
import { useI18n } from '../../i18n/useI18n';

interface FilterDialogProps {
  isOpen: boolean;
  title?: string;
  activeCount?: number;
  onClose: () => void;
  onReset: () => void;
  children: React.ReactNode;
}

export const FilterDialog: React.FC<FilterDialogProps> = ({
  isOpen,
  title,
  activeCount = 0,
  onClose,
  onReset,
  children,
}) => {
  const { t } = useI18n();
  const displayTitle = title || t('common.filterRecords');

  const footerContent = (
    <div className="flex items-center justify-between">
      <button
        type="button"
        onClick={onReset}
        className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-rose-400 transition font-medium px-2 py-1 rounded-lg hover:bg-surface-elevated"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>{t('common.resetAll')}</span>
      </button>

      <div className="flex items-center space-x-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-1.5 bg-surface-elevated hover:bg-surface text-foreground border border-border rounded-xl text-xs font-semibold transition"
        >
          {t('common.cancel')}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="flex items-center space-x-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-900/20 transition"
        >
          <Check className="w-3.5 h-3.5" />
          <span>{t('common.applyFilters')}</span>
        </button>
      </div>
    </div>
  );

  const titleNode = (
    <div className="flex items-center space-x-2">
      <span>{displayTitle}</span>
      {activeCount > 0 && (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
          {t('common.activeCount', { count: activeCount })}
        </span>
      )}
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={titleNode}
      icon={<Filter className="w-4 h-4" />}
      maxWidth="lg"
      footer={footerContent}
    >
      <div className="space-y-4 text-xs">{children}</div>
    </Modal>
  );
};
