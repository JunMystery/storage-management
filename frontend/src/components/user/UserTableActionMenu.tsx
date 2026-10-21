import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Key, MoreVertical, Edit3, Smartphone, Trash2, User as UserIcon } from 'lucide-react';
import { User } from '../../types';
import { useI18n } from '../../i18n/useI18n';

interface UserTableActionMenuProps {
  user: User;
  onViewDetail?: (user: User) => void;
  onEditUser: (user: User) => void;
  onDeleteUser: (user: User) => void;
  onManagePermissions?: (user: User) => void;
  onViewSessions?: (user: User) => void;
}

export const UserTableActionMenu: React.FC<UserTableActionMenuProps> = ({
  user,
  onViewDetail,
  onEditUser,
  onDeleteUser,
  onManagePermissions,
  onViewSessions,
}) => {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const updateCoords = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const menuWidth = 176;
    const left = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8));
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < 150 && rect.top > spaceBelow;
    const top = openUp ? Math.max(8, rect.top - 140) : rect.bottom + 6;
    setCoords({ top, left });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updateCoords();
    const handleEvents = () => updateCoords();
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        buttonRef.current && !buttonRef.current.contains(target) &&
        menuRef.current && !menuRef.current.contains(target)
      ) {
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
    <div className="flex items-center justify-end space-x-1.5">
      {onManagePermissions && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onManagePermissions(user);
          }}
          className="inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/25 text-xs font-semibold transition-all shadow-xs cursor-pointer"
          title={t('users.managePermissions')}
        >
          <Key className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t('users.managePermissions')}</span>
        </button>
      )}

      <div>
        <button
          ref={buttonRef}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            updateCoords();
            setIsOpen((prev) => !prev);
          }}
          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
            isOpen
              ? 'bg-surface-elevated text-foreground border-emerald-500/40'
              : 'bg-surface-elevated/70 hover:bg-surface-elevated text-slate-400 hover:text-slate-200 border-border'
          }`}
          title={t('users.moreActions')}
        >
          <MoreVertical className="w-4 h-4" />
        </button>

        {isOpen && typeof document !== 'undefined' && createPortal(
          <div
            ref={menuRef}
            style={{ position: 'fixed', top: coords.top, left: coords.left, zIndex: 99999 }}
            onClick={(e) => e.stopPropagation()}
            className="w-44 p-1 bg-surface-elevated/95 backdrop-blur-md border border-border rounded-xl shadow-2xl animate-fade-in text-left divide-y divide-border/40"
          >
            <div className="py-0.5">
              {onViewDetail && (
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onViewDetail(user);
                  }}
                  className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-surface hover:text-foreground transition cursor-pointer"
                >
                  <UserIcon className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t('users.viewDetail')}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onEditUser(user);
                }}
                className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-surface hover:text-foreground transition cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-slate-400" />
                <span>{t('users.editUser')}</span>
              </button>

              {onViewSessions && (
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onViewSessions(user);
                  }}
                  className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-surface hover:text-foreground transition cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5 text-sky-400" />
                  <span>{t('users.viewSessions')}</span>
                </button>
              )}
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onDeleteUser(user);
                }}
                className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t('users.deleteUser')}</span>
              </button>
            </div>
          </div>,
          document.body
        )}
      </div>
    </div>
  );
};
