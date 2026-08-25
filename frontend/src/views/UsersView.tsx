import React, { useEffect, useState } from 'react';
import { Users, UserPlus, Search, Shield, RefreshCw, Edit3, Trash2 } from 'lucide-react';
import { User } from '../types';
import { request } from '../lib/api';
import { CreateUserModal, EditUserModal, AVAILABLE_VIEWS } from '../components/UserModals';

export const UsersView: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const res = await request<User[]>('/api/v1/users');
      setUsers(res || []);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleDelete = async (user: User) => {
    if (!window.confirm(`Are you sure you want to delete user "${user.username}"?`)) {
      return;
    }
    try {
      await request(`/api/v1/users/${user.id}`, { method: 'DELETE' });
      loadUsers();
    } catch (err: any) {
      alert(err?.message || 'Failed to delete user');
    }
  };

  const filteredUsers = users.filter((u) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.username.toLowerCase().includes(q) ||
      u.full_name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-wide flex items-center space-x-2.5">
            <Users className="w-6 h-6 text-emerald-400" />
            <span>User Management & Permissions</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Create users, assign access roles, and toggle show/hide screen visibility permissions per user.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={loadUsers}
            title="Refresh user list"
            className="p-2 rounded-lg bg-surface border border-border text-slate-400 hover:text-white hover:bg-surface-elevated transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-900/30 transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>New User</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface border border-border rounded-xl p-4 shadow-md flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by username, name, email, or role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-elevated border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="text-xs text-slate-400">
          Total Users: <span className="font-mono text-white font-bold">{users.length}</span>
        </div>
      </div>

      {/* Users Table */}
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
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400">
                    <Shield className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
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
                            onClick={() => setEditingUser(u)}
                            className="px-2.5 py-1.5 rounded-lg bg-surface-elevated hover:bg-emerald-500/10 border border-border hover:border-emerald-500/30 text-emerald-400 text-xs font-medium transition-all"
                            title="Edit User & Permissions"
                          >
                            <Edit3 className="w-3.5 h-3.5 inline mr-1" />
                            Edit
                          </button>
                          {u.role !== 'admin' && (
                            <button
                              onClick={() => handleDelete(u)}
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
      </div>

      {/* Modals */}
      <CreateUserModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={loadUsers}
      />

      <EditUserModal
        isOpen={!!editingUser}
        user={editingUser}
        onClose={() => setEditingUser(null)}
        onSuccess={loadUsers}
      />
    </div>
  );
};
