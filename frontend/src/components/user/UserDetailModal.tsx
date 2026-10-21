import React, { useEffect, useState } from 'react';
import { Edit3, Smartphone, User as UserIcon, Shield } from 'lucide-react';
import { User, Role } from '../../types';
import { EmployeeProfile } from '../../types/employee';
import { getUserProfile } from '../../lib/api_users';
import { Modal } from '../common/Modal';
import { useI18n } from '../../i18n/useI18n';
import { UserDetailProfileContent } from './UserDetailProfileContent';

interface UserDetailModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onEditUser?: (user: User) => void;
  onManagePermissions?: (user: User) => void;
  onViewSessions?: (user: User) => void;
}

const getRoleBadgeClass = (role?: Role) => {
  switch (role) {
    case 'admin':
      return 'bg-purple-500/20 text-purple-400 border border-purple-500/30';
    case 'manager':
      return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
    case 'operator':
      return 'bg-amber-500/20 text-amber-400 border border-amber-500/30';
    case 'viewer':
      return 'bg-slate-500/20 text-slate-400 border border-slate-500/30';
    default:
      return 'bg-slate-500/20 text-slate-400 border border-slate-500/30';
  }
};

export const UserDetailModal: React.FC<UserDetailModalProps> = ({
  isOpen,
  user,
  onClose,
  onEditUser,
  onManagePermissions,
  onViewSessions,
}) => {
  const { t } = useI18n();
  const [profile, setProfile] = useState<EmployeeProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!user || !isOpen) {
      setProfile(null);
      return;
    }
    let isMounted = true;
    const fetchProfile = async () => {
      setIsLoading(true);
      try {
        const data = await getUserProfile(user.id);
        if (isMounted) setProfile(data);
      } catch (err) {
        console.error('Failed to fetch user profile:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    fetchProfile();
    return () => {
      isMounted = false;
    };
  }, [user, isOpen]);

  if (!isOpen || !user) return null;

  const primaryDept = profile?.department_name;

  const footerContent = (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-2.5">
      <div className="flex items-center space-x-2 flex-wrap gap-y-2">
        {onEditUser && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onEditUser(user);
            }}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface border border-border text-xs font-semibold text-slate-200 hover:text-emerald-400 transition cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{t('users.editUser')}</span>
          </button>
        )}
        {onManagePermissions && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onManagePermissions(user);
            }}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface border border-border text-xs font-semibold text-slate-200 hover:text-emerald-400 transition cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5 text-purple-400" />
            <span>{t('users.permissions')}</span>
          </button>
        )}
        {onViewSessions && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onViewSessions(user);
            }}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface border border-border text-xs font-semibold text-slate-200 hover:text-sky-400 transition cursor-pointer"
          >
            <Smartphone className="w-3.5 h-3.5 text-sky-400" />
            <span>{t('users.viewSessions')}</span>
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onClose}
        className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-surface-elevated hover:bg-surface border border-border transition cursor-pointer self-end sm:self-auto"
      >
        {t('common.close')}
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('users.userDetailTitle')}
      maxWidth="60vw"
      footer={footerContent}
    >
      <div className="space-y-4">
        {/* User Identity Header Card */}
        <div className="p-4 rounded-2xl bg-surface-elevated/40 border border-border flex flex-col sm:flex-row items-center sm:items-start space-y-3 sm:space-y-0 sm:space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={user.full_name || user.username}
                className="w-full h-full rounded-2xl object-cover"
              />
            ) : (
              <UserIcon className="w-7 h-7 text-emerald-400" />
            )}
          </div>

          <div className="min-w-0 flex-1 text-center sm:text-left space-y-1">
            <div className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-2">
              <h2 className="text-base font-bold text-foreground truncate">
                {user.full_name || profile?.full_name || user.username}
              </h2>
              <span className="text-xs font-mono text-slate-400">@{user.username}</span>
            </div>

            <div className="flex items-center justify-center sm:justify-start space-x-2 pt-0.5 flex-wrap">
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wider ${getRoleBadgeClass(user.role)}`}>
                {user.role}
              </span>
              <span className={`inline-flex items-center text-[11px] font-semibold ${user.is_active ? 'text-emerald-400' : 'text-rose-400'}`}>
                <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${user.is_active ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
                {user.is_active ? t('users.active') : t('users.inactive')}
              </span>
            </div>
          </div>
        </div>

        {/* Profile Content Body */}
        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-2">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs text-slate-400">{t('common.loading')}</span>
          </div>
        ) : (
          <UserDetailProfileContent
            user={user}
            profile={profile}
            primaryDept={primaryDept}
          />
        )}
      </div>
    </Modal>
  );
};
