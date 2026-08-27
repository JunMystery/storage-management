import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MoreVertical, Layers, ArrowRightLeft, Edit, Trash2 } from 'lucide-react';
import { Asset } from '../../types';
import { useI18n } from '../../i18n/useI18n';

interface AssetRowActionMenuProps {
  asset: Asset;
  onOpenMount: (asset: Asset) => void;
  onOpenRelocate: (asset: Asset) => void;
  onEditAsset: (asset: Asset) => void;
  onDeleteAsset: (id: string, tag: string) => void;
}

export const AssetRowActionMenu: React.FC<AssetRowActionMenuProps> = ({
  asset,
  onOpenMount,
  onOpenRelocate,
  onEditAsset,
  onDeleteAsset,
}) => {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const popoverWidth = 160;
      const popoverHeight = 150;
      const spaceBelow = window.innerHeight - rect.bottom;
      const shouldFlip = spaceBelow < popoverHeight && rect.top > spaceBelow;

      setCoords({
        top: shouldFlip ? rect.top - popoverHeight - 4 : rect.bottom + 4,
        left: Math.max(8, Math.min(rect.right - popoverWidth, window.innerWidth - popoverWidth - 8)),
      });
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleDismiss = (e: MouseEvent) => {
      if (
        menuRef.current && !menuRef.current.contains(e.target as Node) &&
        buttonRef.current && !buttonRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleScrollOrResize = () => setIsOpen(false);

    document.addEventListener('mousedown', handleDismiss);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      document.removeEventListener('mousedown', handleDismiss);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isOpen]);

  const handleAction = (e: React.MouseEvent, action: () => void) => {
    e.stopPropagation();
    setIsOpen(false);
    action();
  };

  return (
    <div className="relative inline-block text-left">
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleMenu}
        className="p-1.5 rounded-lg text-slate-400 hover:text-foreground hover:bg-surface-elevated transition active:scale-95"
        title={t('common.actions')}
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={menuRef}
            style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
            className="fixed z-[99999] w-40 bg-surface border border-border rounded-xl shadow-2xl backdrop-blur-md py-1.5 text-xs divide-y divide-border animate-in fade-in zoom-in-95 duration-100"
          >
            <div className="py-1">
              <button
                type="button"
                onClick={(e) => handleAction(e, () => onOpenMount(asset))}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-emerald-400 hover:bg-emerald-500/10 transition text-left"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{t('assets.mount')}</span>
              </button>
              <button
                type="button"
                onClick={(e) => handleAction(e, () => onOpenRelocate(asset))}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-sky-400 hover:bg-sky-500/10 transition text-left"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>{t('assets.move')}</span>
              </button>
            </div>
            <div className="py-1">
              <button
                type="button"
                onClick={(e) => handleAction(e, () => onEditAsset(asset))}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-foreground hover:bg-surface-elevated transition text-left"
              >
                <Edit className="w-3.5 h-3.5 text-slate-400" />
                <span>{t('assets.edit')}</span>
              </button>
              <button
                type="button"
                onClick={(e) => handleAction(e, () => onDeleteAsset(asset.id, asset.asset_tag))}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-rose-400 hover:bg-rose-500/10 transition text-left"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t('assets.delete')}</span>
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
