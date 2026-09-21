import React from 'react';
import { User, Role } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { UserPermsBadge } from './UserPermsBadge';
import { UserScopePopover } from './UserScopePopover';
import { UserTableActionMenu } from './UserTableActionMenu';

interface UserTableRowProps {
  user: User;
  idx: number;
  onEditUser: (user: User) => void;
  onDeleteUser: (user: User) => void;
  onManagePermissions?: (user: User) => void;
  onViewSessions?: (user: User) => void;
}

const getRoleBadgeColor = (role: Role) => {
  switch (role) {
    case 'admin':
      return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
    case 'manager':
      return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    case 'operator':
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    case 'viewer':
      return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
    default:
      return 'bg-slate-800 text-slate-300 border-slate-700';
  }
};

export const UserTableRow: React.FC<UserTableRowProps> = ({
  user,
  idx,
  onEditUser,
  onDeleteUser,
  onManagePermissions,
  onViewSessions,
}) => {
  const { t } = useI18n();

  const primaryDept =
    user.departments?.find((d) => d.is_primary)?.department_name ||
    user.departments?.[0]?.department_name;

  return (
    <tr
      onClick={() => onEditUser(user)}
      title={t('users.clickToEditUser')}
      className="table-row-hover animate-row-enter cursor-pointer hover:bg-surface-elevated/70 transition-colors h-14"
      style={{ animationDelay: `${Math.min(idx * 35, 350)}ms` }}
    >
      {/* Identity & Department Column */}
      <td className="px-4 py-2 font-medium text-foreground">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-surface-elevated border border-border flex items-center justify-center text-slate-300 font-bold text-xs uppercase shrink-0 shadow-xs">
            {user.username ? user.username.slice(0, 2).toUpperCase() : 'U'}
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-foreground hover:text-emerald-400 transition-colors truncate">
                {user.full_name || user.username}
              </span>
              {user.full_name && (
                <span className="text-[11px] text-slate-400 font-mono">@{user.username}</span>
              )}
            </div>
            <div className="flex items-center space-x-1.5 text-[11px] text-slate-400 truncate mt-0.5">
              <span className="font-mono">{user.email || '-'}</span>
              {primaryDept && (
                <>
                  <span className="text-slate-600">•</span>
                  <span className="text-emerald-400/90 font-medium">{primaryDept}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </td>

      {/* Role Column */}
      <td className="px-4 py-2 whitespace-nowrap">
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getRoleBadgeColor(user.role)}`}>
          {user.role}
        </span>
      </td>

      {/* Status Column */}
      <td className="px-4 py-2 whitespace-nowrap">
        {user.is_active ? (
          <span className="inline-flex items-center text-emerald-400 font-semibold text-[11px]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse"></span>
            {t('users.active')}
          </span>
        ) : (
          <span className="inline-flex items-center text-rose-400 font-semibold text-[11px]">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mr-1.5"></span>
            {t('users.inactive')}
          </span>
        )}
      </td>

      {/* Permissions Column */}
      <td className="px-4 py-2 whitespace-nowrap">
        <UserPermsBadge user={user} onManagePermissions={onManagePermissions} />
      </td>

      {/* Allowed Views Column */}
      <td className="px-4 py-2 whitespace-nowrap">
        <UserScopePopover user={user} />
      </td>

      {/* Actions Column */}
      <td className="px-4 py-2 text-right whitespace-nowrap">
        <UserTableActionMenu
          user={user}
          onEditUser={onEditUser}
          onDeleteUser={onDeleteUser}
          onManagePermissions={onManagePermissions}
          onViewSessions={onViewSessions}
        />
      </td>
    </tr>
  );
};
