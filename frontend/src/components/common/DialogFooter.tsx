import React from 'react';
import { Loader2 } from 'lucide-react';

interface DialogFooterProps {
  onCancel: () => void;
  onSubmit?: () => void;
  cancelLabel?: string;
  submitLabel?: string;
  isLoading?: boolean;
  submitDisabled?: boolean;
  submitVariant?: 'primary' | 'danger' | 'warning';
  extraActions?: React.ReactNode;
}

export const DialogFooter: React.FC<DialogFooterProps> = ({
  onCancel,
  onSubmit,
  cancelLabel = 'Cancel',
  submitLabel = 'Save Changes',
  isLoading = false,
  submitDisabled = false,
  submitVariant = 'primary',
  extraActions,
}) => {
  const getSubmitClasses = () => {
    switch (submitVariant) {
      case 'danger':
        return 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/30';
      case 'warning':
        return 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-900/30';
      default:
        return 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/30';
    }
  };

  return (
    <div className="flex items-center justify-between gap-3 pt-2">
      <div>{extraActions}</div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-foreground hover:bg-surface-elevated active:scale-95 transition-all disabled:opacity-50"
        >
          {cancelLabel}
        </button>
        <button
          type={onSubmit ? 'button' : 'submit'}
          onClick={onSubmit}
          disabled={submitDisabled || isLoading}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold shadow-md active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${getSubmitClasses()}`}
        >
          {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>{submitLabel}</span>
        </button>
      </div>
    </div>
  );
};
