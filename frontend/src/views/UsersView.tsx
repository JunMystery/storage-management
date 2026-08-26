import React, { useEffect, useState, useMemo } from 'react';
import { Users, UserPlus, Search, RefreshCw } from 'lucide-react';
import { User } from '../types';
import { request } from '../lib/api';
import { searchCollection } from '../lib/searchEngine';
import { CreateUserModal, EditUserModal } from '../components/UserModals';
import { UserTable } from '../components/user/UserTable';

const USER_SEARCH_EXTRACTORS = [
  (u: User) => [u.username, u.full_name, u.email, u.role],
];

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

  const filteredUsers = useMemo(() => {
    return searchCollection(users, searchQuery, USER_SEARCH_EXTRACTORS);
  }, [users, searchQuery]);

  return (
    <div className="space-y-3.5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white tracking-wide flex items-center space-x-2.5">
            <Users className="w-5 h-5 text-emerald-400" />
            <span>User Management & Permissions</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Create users, assign access roles, and toggle show/hide screen visibility permissions per user.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={loadUsers}
            title="Refresh user list"
            className="p-2 rounded-lg bg-surface border border-border text-slate-400 hover:text-white hover:bg-surface-elevated transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-900/30 transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>New User</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface border border-border rounded-xl p-3 shadow-md flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by username, name, email, or role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-elevated border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="text-xs text-slate-400">
          Total Users: <span className="font-mono text-white font-bold">{filteredUsers.length}</span>
        </div>
      </div>

      <UserTable
        users={filteredUsers}
        isLoading={isLoading}
        onEditUser={(u) => setEditingUser(u)}
        onDeleteUser={handleDelete}
      />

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
