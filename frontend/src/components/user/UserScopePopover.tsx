import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Layout, Check, ChevronDown } from 'lucide-react';
import { User } from '../../types';
import { AVAILABLE_VIEWS } from './constants';
import { useI18n } from '../../i18n/useI18n';

interface UserScopePopoverProps {
  user: User;
}

export const UserScopePopover: React.FC<UserScopePopoverProps> = ({ user }) => {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isAdmin = user.role === 'admin' || user.permissions?.includes('*');
  const allowedList =
    user.allowed_views && user.allowed_views.length > 0
      ? user.allowed_views
      : AVAILABLE_VIEWS.map((v) => v.id);

  const totalCount = Math.max(AVAILABLE_VIEWS.length, allowedList.length);
  const displayCount = isAdmin ? totalCount : allowedList.length;

  const updateCoords = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const popoverWidth = 288;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - popoverWidth - 8));
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < 220 && rect.top > spaceBelow;
    const top = openUp ? Math.max(8, rect.top - 210) : rect.bottom + 6;
    setCoords({ top, left });
  }, []);

  const openPopover = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    updateCoords();
    setIsOpen(true);
  };

  const closePopover = () => {
    timerRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 180);
  };

  const togglePopover = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (timerRef.current) clearTimeout(timerRef.current);
    if (isOpen) {
      setIsOpen(false);
    } else {
      updateCoords();
      setIsOpen(true);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    updateCoords();
    const handleEvents = () => updateCoords();
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        buttonRef.current && !buttonRef.current.contains(target) &&
        popoverRef.current && !popoverRef.current.contains(target)
      ) {
        if (timerRef.current) clearTimeout(timerRef.current);
        setIsOpen(false);
      }
    };
    window.addEventListener('scroll', handleEvents, true);
    window.addEventListener('resize', handleEvents);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('scroll', handleEvents, true);
      window.removeEventListener('resize', handleEvents);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [isOpen, updateCoords]);

  return (
    <div
      className="inline-block"
      onMouseEnter={openPopover}
      onMouseLeave={closePopover}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={togglePopover}
        className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-surface-elevated hover:bg-sky-500/10 hover:border-sky-500/30 border border-border text-slate-300 hover:text-sky-300 text-[11px] font-medium transition cursor-pointer"
        title={t('users.clickToViewDetail')}
      >
        <Layout className="w-3 h-3 text-sky-400" />
        <span className="font-mono">{displayCount}/{totalCount}</span>
        <span className="text-[10px] text-slate-400">
          {t('users.screensCount', { count: displayCount, total: totalCount }).split(' ')[1] || 'Views'}
        </span>
        <ChevronDown className="w-2.5 h-2.5 opacity-60 ml-0.5" />
      </button>

      {isOpen && typeof document !== 'undefined' && createPortal(
        <div
          ref={popoverRef}
          style={{ position: 'fixed', top: coords.top, left: coords.left, zIndex: 99999 }}
          onClick={(e) => e.stopPropagation()}
          onMouseEnter={openPopover}
          onMouseLeave={closePopover}
          className="w-72 p-3 bg-surface-elevated border border-border rounded-xl shadow-2xl animate-fade-in text-left pointer-events-auto"
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-border/70">
            <span className="text-[11px] font-bold text-foreground flex items-center space-x-1.5">
              <Layout className="w-3.5 h-3.5 text-sky-400" />
              <span>{t('users.allowedViewsTitle')}</span>
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-md bg-sky-500/15 text-sky-300 font-bold">
              {displayCount}/{totalCount}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
            {allowedList.map((viewId) => (
              <span
                key={viewId}
                className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-surface text-slate-200 border border-border text-[10px] font-mono"
              >
                <Check className="w-2.5 h-2.5 text-emerald-400" />
                <span>{viewId}</span>
              </span>
            ))}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
