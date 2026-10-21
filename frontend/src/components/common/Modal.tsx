import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl' | '5xl' | '6xl' | '7xl' | '60vw' | '60%' | '80vw' | '80%' | 'full';
  cardClassName?: string;
  contentClassName?: string;
  hideHeader?: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const MAX_WIDTH_MAP: Record<string, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  '6xl': 'max-w-6xl',
  '7xl': 'max-w-7xl',
  '60vw': 'w-[95vw] md:w-[60vw] md:max-w-[60vw]',
  '60%': 'w-[95vw] md:w-[60vw] md:max-w-[60vw]',
  '80vw': 'w-[95vw] md:w-[80vw] md:max-w-[80vw]',
  '80%': 'w-[95vw] md:w-[80vw] md:max-w-[80vw]',
  full: 'w-[95vw] max-w-[95vw]',
};

export interface DialogPortalProps {
  isOpen: boolean;
  onClose?: () => void;
  children: React.ReactNode;
  backdropClassName?: string;
  preventBackdropClose?: boolean;
  layoutClassName?: string;
}

/**
 * Universal Dialog Portal & Backdrop wrapper.
 * Ensures any modal or dialog mounts directly to document.body,
 * avoiding container-overflow and transform containing-block traps.
 */
export const DialogPortal: React.FC<DialogPortalProps> = ({
  isOpen,
  onClose,
  children,
  backdropClassName = 'bg-black/70 backdrop-blur-md',
  preventBackdropClose = false,
  layoutClassName,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) onClose();
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[100] ${backdropClassName} ${layoutClassName || 'flex items-center justify-center p-4 overflow-y-auto'} animate-fade-in`}
      onClick={(e) => {
        if (!preventBackdropClose && onClose && e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      {children}
    </div>,
    document.body
  );
};

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  maxWidth = 'lg',
  cardClassName = '',
  contentClassName = '',
  hideHeader = false,
  children,
  footer,
}) => {
  const widthClass = MAX_WIDTH_MAP[maxWidth] || 'max-w-lg';

  return (
    <DialogPortal isOpen={isOpen} onClose={onClose}>
      <div
        className={`bg-surface border border-border rounded-2xl w-full ${widthClass} shadow-2xl overflow-hidden my-auto animate-modal-pop flex flex-col max-h-[90vh] ${cardClassName}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        {!hideHeader && title && (
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-surface-elevated/40 shrink-0">
            <div className="flex items-center space-x-2.5 min-w-0">
              {icon && (
                <div className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                  {icon}
                </div>
              )}
              <div className="truncate">
                <h3 className="text-sm font-bold text-foreground tracking-wide truncate">{title}</h3>
                {subtitle && <p className="text-[11px] text-slate-400 truncate">{subtitle}</p>}
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-foreground hover:bg-surface-elevated active:scale-80 transition-all shrink-0 ml-2"
              title="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Modal Body */}
        <div className={`p-5 overflow-y-auto flex-1 ${contentClassName}`}>{children}</div>

        {/* Modal Footer */}
        {footer && (
          <div className="px-5 py-3 border-t border-border bg-surface-elevated/40 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </DialogPortal>
  );
};
