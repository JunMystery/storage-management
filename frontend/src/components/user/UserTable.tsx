import React from 'react';
import { User } from '../../types';
import { usePagination } from '../../hooks/usePagination';
import { Pagination } from '../common/Pagination';
import { Shield, Edit3, Trash2 } from 'lucide-react';
import { AVAILABLE_VIEWS } from '../UserModals';

interface UserTableProps {
  users: User[];
  isLoading: boolean;
  onEditUser: (user: User) => void;
  onDeleteUser: (user: User) => void;
}

export const UserTable: React.FC<UserTableProps> = ({
  users,
  isLoading,
  onEditUser,
  onDeleteUser,
}) => {
  const {
    paginatedItems,
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    pageSize,
    goToPage,
    setPageSize,
  } = usePagination(users, { initialPageSize: 20 });

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'manager':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'operator':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="bg-surface border border-border rounded-xl shadow-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-elevated/80 border-b border-border text-slate-400 font-semibold uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">User & Identity</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Allowed Views / Features</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-slate-300">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="text-center py-12 text-slate-400">
                  <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                  Loading accounts...
                </td>
              </tr>
            ) : totalItems === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12 text-slate-400">
                  <Shield className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  No users found.
                </td>
              </tr>
            ) : (
              paginatedItems.map((u) => {
                const allowedList = u.allowed_views && u.allowed_views.length > 0
                  ? u.allowed_views
                  : AVAILABLE_VIEWS.map((v) => v.id);

                return (
                  <tr key={u.id} className="hover:bg-surface-elevated/40 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-white">{u.full_name || u.username}</div>
                      <div className="text-[11px] font-mono text-emerald-400 mt-0.5">@{u.username}</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300">{u.email}</td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase border ${getRoleBadgeColor(u.role)}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {u.is_active ? (
                        <span className="inline-flex items-center text-emerald-400 font-semibold text-[11px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5"></span>
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-rose-400 font-semibold text-[11px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mr-1.5"></span>
                          Disabled
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {allowedList.map((viewId) => (
                          <span
                            key={viewId}
                            className="px-2 py-0.5 rounded bg-surface-elevated border border-border text-[10px] text-slate-300 font-mono capitalize"
                          >
                            {viewId}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => onEditUser(u)}
                          className="px-2.5 py-1.5 rounded-lg bg-surface-elevated hover:bg-emerald-500/10 border border-border hover:border-emerald-500/30 text-emerald-400 text-xs font-medium transition-all"
                          title="Edit User & Permissions"
                        >
                          <Edit3 className="w-3.5 h-3.5 inline mr-1" />
                          Edit
                        </button>
                        {u.role !== 'admin' && (
                          <button
                            onClick={() => onDeleteUser(u)}
                            className="p-1.5 rounded-lg bg-surface-elevated hover:bg-rose-500/10 border border-border hover:border-rose-500/30 text-rose-400 transition-all"
                            title="Delete User"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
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
