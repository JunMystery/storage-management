import React from 'react';
import { Filter, RotateCcw, Check } from 'lucide-react';
import { Modal } from './Modal';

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
  title = 'Filter Records',
  activeCount = 0,
  onClose,
  onReset,
  children,
}) => {
  const footerContent = (
    <div className="flex items-center justify-between">
      <button
        type="button"
        onClick={onReset}
        className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-rose-400 transition font-medium px-2 py-1 rounded-lg hover:bg-slate-800"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>Reset All</span>
      </button>

      <div className="flex items-center space-x-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onClose}
          className="flex items-center space-x-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-900/20 transition"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Apply Filters</span>
        </button>
      </div>
    </div>
  );

  const titleNode = (
    <div className="flex items-center space-x-2">
      <span>{title}</span>
      {activeCount > 0 && (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
          {activeCount} active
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
