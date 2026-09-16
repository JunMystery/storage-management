import React, { useEffect } from 'react';
import { X, ExternalLink } from 'lucide-react';
import { DialogPortal } from './Modal';

interface PhotoLightboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  title?: string;
  subtitle?: string;
}

export const PhotoLightboxModal: React.FC<PhotoLightboxModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  title,
  subtitle,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <DialogPortal isOpen={isOpen} onClose={onClose}>
      <div
        className="relative max-w-2xl w-full mx-4 bg-surface border border-border/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/60 bg-surface-elevated/50">
          <div className="min-w-0 pr-2">
            <h3 className="text-sm font-bold text-foreground truncate">{title || 'Photo'}</h3>
            {subtitle && <p className="text-xs text-slate-400 truncate">{subtitle}</p>}
          </div>
          <div className="flex items-center space-x-1.5">
            <a
              href={imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition"
              title="Open full image"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 flex items-center justify-center bg-black/40">
          <img
            src={imageUrl}
            alt={title || 'Item photo'}
            className="w-full max-h-[70vh] object-contain rounded-lg shadow-md aspect-square"
          />
        </div>
      </div>
    </DialogPortal>
  );
};
