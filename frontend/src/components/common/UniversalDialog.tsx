import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle2, AlertTriangle, Info, HelpCircle, X } from 'lucide-react';
import { DialogPortal } from './Modal';
import { ActiveDialogState, DialogVariant } from '../../context/DialogContext';
import { useI18n } from '../../i18n/useI18n';

interface UniversalDialogProps {
  dialog: ActiveDialogState;
  onClose: () => void;
  onConfirm?: (value?: any) => void;
}

const VARIANT_CONFIG: Record<DialogVariant, { icon: React.ComponentType<{ className?: string }>; color: string; buttonBg: string }> = {
  info: { icon: Info, color: 'text-sky-400 bg-sky-500/10 border-sky-500/20', buttonBg: 'bg-sky-600 hover:bg-sky-500 text-white' },
  success: { icon: CheckCircle2, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', buttonBg: 'bg-emerald-600 hover:bg-emerald-500 text-white' },
  warning: { icon: AlertTriangle, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', buttonBg: 'bg-amber-600 hover:bg-amber-500 text-white' },
  error: { icon: AlertCircle, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20', buttonBg: 'bg-rose-600 hover:bg-rose-500 text-white' },
  danger: { icon: AlertCircle, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20', buttonBg: 'bg-rose-600 hover:bg-rose-500 text-white' },
};

export const UniversalDialog: React.FC<UniversalDialogProps> = ({ dialog, onClose, onConfirm }) => {
  const { t } = useI18n();
  const [inputValue, setInputValue] = useState(dialog.defaultValue || '');
  const inputRef = useRef<HTMLInputElement>(null);

  const isPrompt = dialog.mode === 'prompt';
  const isConfirm = dialog.mode === 'confirm';
  const isAlert = dialog.mode === 'alert';

  const cfg = VARIANT_CONFIG[dialog.type] || VARIANT_CONFIG.info;
  const IconComponent = isPrompt ? HelpCircle : cfg.icon;

  useEffect(() => {
    if (isPrompt) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isPrompt]);

  const handleConfirm = () => {
    const val = isPrompt ? inputValue : isConfirm ? true : undefined;
    if (onConfirm) {
      onConfirm(val);
    } else {
      dialog.resolve(val);
    }
  };

  const handleCancel = () => {
    onClose();
  };

  const title = dialog.title || (
    isAlert ? t('common.dialogTitleAlert') : isConfirm ? t('common.dialogTitleConfirm') : t('common.dialogTitlePrompt')
  );

  return (
    <DialogPortal isOpen={true} onClose={handleCancel}>
      <div
        className="w-full max-w-md bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3.5">
            <div className={`p-2.5 rounded-xl border ${cfg.color} shrink-0`}>
              <IconComponent className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <h3 className="text-sm font-bold text-foreground tracking-tight">{title}</h3>
              <p className="text-xs text-foreground-muted mt-1 leading-relaxed whitespace-pre-line">{dialog.message}</p>
            </div>
            <button
              onClick={handleCancel}
              className="p-1 rounded-lg text-slate-400 hover:text-foreground hover:bg-surface-elevated transition-colors"
              aria-label={t('common.close')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {isPrompt && (
            <div className="pt-1">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleConfirm();
                }}
                placeholder={dialog.placeholder || ''}
                className="w-full bg-surface-elevated border border-border focus:border-emerald-500 rounded-xl px-3.5 py-2 text-xs text-foreground placeholder-slate-500 outline-none transition"
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border/40">
            {(isConfirm || isPrompt) && (
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-foreground hover:bg-surface-elevated transition active:scale-95"
              >
                {dialog.cancelText || t('common.cancel')}
              </button>
            )}
            <button
              type="button"
              onClick={handleConfirm}
              className={`px-4 py-2 rounded-xl text-xs font-bold shadow-md transition active:scale-95 ${cfg.buttonBg}`}
            >
              {isAlert
                ? dialog.confirmText || t('common.ok')
                : dialog.confirmText || t('common.confirm')}
            </button>
          </div>
        </div>
      </div>
    </DialogPortal>
  );
};
