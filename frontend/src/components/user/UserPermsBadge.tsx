import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Shield, Key } from 'lucide-react';
import { User } from '../../types';
import { useI18n } from '../../i18n/useI18n';

interface UserPermsBadgeProps {
  user: User;
  onManagePermissions?: (user: User) => void;
}

export const UserPermsBadge: React.FC<UserPermsBadgeProps> = ({
  user,
  onManagePermissions,
}) => {
  const { t } = useI18n();
  const [isHovered, setIsHovered] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isAdmin = user.role === 'admin' || user.permissions?.includes('*');
  const permsCount = user.permissions?.length ?? 0;

  const updateCoords = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const popoverWidth = isAdmin ? 224 : 260;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - popoverWidth - 8));
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < 180 && rect.top > spaceBelow;
    const top = openUp ? Math.max(8, rect.top - 160) : rect.bottom + 6;
    setCoords({ top, left });
  }, [isAdmin]);

  const openPopover = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    updateCoords();
    setIsHovered(true);
  };

  const closePopover = () => {
    timerRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 150);
  };

  useEffect(() => {
    if (!isHovered) return;
    updateCoords();
    const handleEvents = () => updateCoords();
    window.addEventListener('scroll', handleEvents, true);
    window.addEventListener('resize', handleEvents);
    return () => {
      window.removeEventListener('scroll', handleEvents, true);
      window.removeEventListener('resize', handleEvents);
    };
  }, [isHovered, updateCoords]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onManagePermissions?.(user);
  };

  if (isAdmin) {
    return (
      <div
        className="inline-block"
        onMouseEnter={openPopover}
        onMouseLeave={closePopover}
      >
        <button
          ref={buttonRef}
          type="button"
          onClick={handleClick}
          className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 hover:text-purple-200 border border-purple-500/30 text-[11px] font-semibold transition cursor-pointer"
          title={t('users.managePermissions')}
        >
          <Shield className="w-3.5 h-3.5 text-purple-400" />
          <span>{t('users.allPermissions')}</span>
        </button>

        {isHovered && typeof document !== 'undefined' && createPortal(
          <div
            ref={popoverRef}
            style={{ position: 'fixed', top: coords.top, left: coords.left, zIndex: 99999 }}
            onClick={(e) => e.stopPropagation()}
            onMouseEnter={openPopover}
            onMouseLeave={closePopover}
            className="w-56 p-2.5 bg-surface-elevated/95 backdrop-blur-md border border-purple-500/30 rounded-xl shadow-2xl animate-fade-in text-left pointer-events-auto"
          >
            <div className="text-[11px] font-bold text-purple-300 flex items-center space-x-1.5">
              <Shield className="w-3.5 h-3.5 text-purple-400" />
              <span>{t('users.allPermissionsGranted')}</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
              {t('users.adminRoleDesc')}
            </p>
          </div>,
          document.body
        )}
      </div>
    );
  }

  return (
    <div
      className="inline-block"
      onMouseEnter={openPopover}
      onMouseLeave={closePopover}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={handleClick}
        className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-surface-elevated hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/30 border border-border text-[11px] font-mono transition cursor-pointer text-slate-300"
        title={t('users.managePermissions')}
      >
        <Key className="w-3 h-3 text-emerald-400" />
        <span>{t('users.permsCount', { count: permsCount })}</span>
      </button>

      {isHovered && user.permissions && user.permissions.length > 0 && typeof document !== 'undefined' && createPortal(
        <div
          ref={popoverRef}
          style={{ position: 'fixed', top: coords.top, left: coords.left, zIndex: 99999 }}
          onClick={(e) => e.stopPropagation()}
          onMouseEnter={openPopover}
          onMouseLeave={closePopover}
          className="w-64 p-2.5 bg-surface-elevated/95 backdrop-blur-md border border-border rounded-xl shadow-2xl animate-fade-in text-left pointer-events-auto"
        >
          <div className="text-[11px] font-bold text-foreground mb-1.5 flex items-center space-x-1.5">
            <Key className="w-3 h-3 text-emerald-400" />
            <span>{t('users.activePermissions')} ({permsCount})</span>
          </div>
          <div className="flex flex-wrap gap-1 max-h-36 overflow-y-auto">
            {user.permissions.slice(0, 10).map((perm) => (
              <span
                key={perm}
                className="px-1.5 py-0.5 rounded bg-surface text-emerald-300 border border-emerald-500/20 text-[9px] font-mono"
              >
                {perm}
              </span>
            ))}
            {user.permissions.length > 10 && (
              <span className="text-[9px] text-slate-400 italic">
                +{user.permissions.length - 10} more...
              </span>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
