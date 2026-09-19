import React, { useState } from 'react';
import { User, Role } from '../../types';
import { Edit3, Trash2, Shield, Key, Smartphone } from 'lucide-react';
import { Pagination } from '../common/Pagination';
import { TableSkeleton } from '../common/TableSkeleton';
import { TableEmptyState } from '../common/TableEmptyState';
import { AVAILABLE_VIEWS } from './constants';
import { useI18n } from '../../i18n/useI18n';

interface UserTableProps {
  users: User[];
  isLoading: boolean;
  onEditUser: (user: User) => void;
  onDeleteUser: (user: User) => void;
  onManagePermissions?: (user: User) => void;
  onViewSessions?: (user: User) => void;
}

export const UserTable: React.FC<UserTableProps> = ({
  users,
  isLoading,
  onEditUser,
  onDeleteUser,
  onManagePermissions,
  onViewSessions,
}) => {
  const { t } = useI18n();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const totalItems = users.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedItems = users.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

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

  return (
    <div className="table-container">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="table-head-row">
            <tr>
              <th className="table-head-cell">{t('users.userIdentity')}</th>
              <th className="table-head-cell">{t('users.email')}</th>
              <th className="table-head-cell">{t('users.role')}</th>
              <th className="table-head-cell">{t('common.status')}</th>
              <th className="table-head-cell">{t('users.permissions')}</th>
              <th className="table-head-cell">{t('users.allowedViews')}</th>
              <th className="table-head-cell text-right">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60 text-foreground">
            {isLoading ? (
              <TableSkeleton columns={7} rows={pageSize > 5 ? 5 : pageSize} />
            ) : totalItems === 0 ? (
              <TableEmptyState
                colSpan={7}
                title={t('users.noUsers')}
                description={t('common.noData')}
                icon={<Shield className="w-8 h-8 text-emerald-400/80" />}
              />
            ) : (
              paginatedItems.map((u, idx) => {
                const allowedList =
                  u.allowed_views && u.allowed_views.length > 0
                    ? u.allowed_views
                    : AVAILABLE_VIEWS.map((v) => v.id);

                return (
                  <tr
                    key={u.id}
                    onClick={() => onEditUser(u)}
                    title={t('users.clickToEditUser')}
                    className="table-row-hover animate-row-enter cursor-pointer hover:bg-surface-elevated/70 transition-colors"
                    style={{ animationDelay: `${Math.min(idx * 35, 350)}ms` }}
                  >
                    <td className="px-4 py-3.5 font-medium text-foreground">
                      <div className="flex items-center space-x-2.5">
                        <div className="w-7 h-7 rounded-lg bg-surface-elevated border border-border flex items-center justify-center text-slate-300 font-bold text-xs uppercase group-hover:border-emerald-500/40">
                          {u.username ? u.username.slice(0, 2).toUpperCase() : 'U'}
                        </div>
                        <div>
                          <div className="font-semibold text-foreground hover:text-emerald-400 transition-colors">{u.username}</div>
                          <div className="text-[11px] text-slate-400">{u.full_name || '-'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300 font-mono text-xs">{u.email || '-'}</td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getRoleBadgeColor(u.role)}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {u.is_active ? (
                        <span className="inline-flex items-center text-emerald-400 font-semibold text-[11px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5"></span>
                          {t('users.active')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-rose-400 font-semibold text-[11px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mr-1.5"></span>
                          {t('users.inactive')}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onManagePermissions?.(u);
                        }}
                        className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-surface-elevated hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/30 border border-border text-[11px] font-mono transition"
                        title={t('users.managePermissions')}
                      >
                        <Key className="w-3 h-3 text-emerald-400" />
                        <span>{u.permissions?.length ?? 32} perms</span>
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="tag-cluster">
                        {allowedList.map((viewId) => (
                          <span key={viewId} className="badge-tag">
                            {viewId}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-1.5">
                      {onManagePermissions && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onManagePermissions(u);
                          }}
                          className="p-1.5 rounded-lg bg-surface-elevated hover:bg-emerald-500/10 text-slate-300 hover:text-emerald-400 border border-border transition-all"
                          title={t('users.managePermissions')}
                        >
                          <Key className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onViewSessions && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onViewSessions(u);
                          }}
                          className="p-1.5 rounded-lg bg-surface-elevated hover:bg-sky-500/10 text-slate-300 hover:text-sky-400 border border-border transition-all"
                          title={t('users.viewSessions')}
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditUser(u);
                        }}
                        className="p-1.5 rounded-lg bg-surface-elevated hover:bg-surface text-slate-300 hover:text-emerald-400 border border-border transition-all"
                        title={t('users.editUser')}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteUser(u);
                        }}
                        className="p-1.5 rounded-lg bg-surface-elevated hover:bg-rose-500/10 text-slate-300 hover:text-rose-400 border border-border transition-all"
                        title={t('users.deleteUser')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        pageSize={pageSize}
        onPageChange={goToPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
};
