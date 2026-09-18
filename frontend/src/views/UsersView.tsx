import React, { useEffect, useState, useMemo } from 'react';
import { Users, UserPlus, Search, RefreshCw, Shield, Key, Smartphone, Lock, Building2, FileCode } from 'lucide-react';
import { User } from '../types';
import { request } from '../lib/api';
import { searchCollection } from '../lib/searchEngine';
import { CreateUserModal, EditUserModal } from '../components/UserModals';
import { UserTable } from '../components/user/UserTable';
import { RolePresetsView } from '../components/user/RolePresetsView';
import { PermissionMatrixModal } from '../components/user/PermissionMatrixModal';
import { UserSessionsModal } from '../components/user/UserSessionsModal';
import { DocumentTemplatesModal } from './admin/DocumentTemplatesModal';
import { useI18n } from '../i18n/useI18n';
import { dialog } from '../context/DialogContext';
import { useAppNavigation } from '../context/NavigationContext';
import { useAuth } from '../context/AuthContext';
import { SubTabBar, TabItem } from '../components/common/SubTabBar';
import { DepartmentsView } from './admin/DepartmentsView';

const USER_SEARCH_EXTRACTORS = [
  (u: User) => [u.username, u.full_name, u.email, u.role],
];

type ActiveTab = 'directory' | 'matrix' | 'security';

export const UsersView: React.FC = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const { currentView, getViewActiveTab, setViewActiveTab, setSubBreadcrumb } = useAppNavigation();
  const defaultTab = currentView === 'departments' ? 'departments' : (user?.role === 'admin' ? 'users' : 'departments');
  const activeClusterTab = currentView === 'departments' ? 'departments' : getViewActiveTab('users', defaultTab);

  const clusterTabs: TabItem[] = [
    { id: 'users', label: t('nav.tabUsers'), icon: Users },
    { id: 'departments', label: t('nav.tabDepartments'), icon: Building2 },
  ];

  const handleClusterTabChange = (tabId: string) => {
    setViewActiveTab('users', tabId);
  };

  useEffect(() => {
    if (activeClusterTab === 'departments') {
      setSubBreadcrumb({
        label: t('nav.tabDepartments'),
        labelKey: 'nav.tabDepartments',
        onBack: () => handleClusterTabChange('users'),
      });
    } else {
      setSubBreadcrumb(null);
    }
  }, [activeClusterTab]);

  const [activeTab, setActiveTab] = useState<ActiveTab>('directory');
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [matrixUser, setMatrixUser] = useState<User | null>(null);
  const [sessionUser, setSessionUser] = useState<User | null>(null);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState<boolean>(false);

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
    const ok = await dialog.confirm(t('users.deleteConfirmPrompt', { name: user.username }), 'danger');
    if (!ok) {
      return;
    }
    try {
      await request(`/api/v1/users/${user.id}`, { method: 'DELETE' });
      loadUsers();
    } catch (err: any) {
      dialog.alert(err?.message || t('users.deleteError'), 'error');
    }
  };

  const filteredUsers = useMemo(() => {
    return searchCollection(users, searchQuery, USER_SEARCH_EXTRACTORS);
  }, [users, searchQuery]);

  return (
    <div className="space-y-4">
      <SubTabBar
        tabs={clusterTabs}
        activeTab={activeClusterTab}
        onChange={handleClusterTabChange}
      />

      {activeClusterTab === 'departments' ? (
        <DepartmentsView />
      ) : (
        <>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-xl p-4 shadow-md">
            <div>
              <h1 className="text-xl font-bold text-foreground tracking-tight flex items-center space-x-2.5">
                <Users className="w-5 h-5 text-emerald-400" />
                <span>{t('users.title')}</span>
              </h1>
              <p className="text-xs text-slate-400 mt-1">{t('users.subtitle')}</p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsTemplatesOpen(true)}
                title="Quản lý cấu trúc mẫu phiếu XML hệ thống"
                className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs font-semibold active:scale-95 transition-all cursor-pointer"
              >
                <FileCode className="w-4 h-4 text-purple-400" />
                <span>Mẫu Phiếu XML</span>
              </button>
              <button
                onClick={loadUsers}
                title={t('common.refresh')}
                className="p-2 rounded-xl bg-surface-elevated border border-border text-slate-400 hover:text-foreground active:scale-90 transition-all"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={() => setIsCreateOpen(true)}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-900/30 active:scale-95 transition-all"
              >
                <UserPlus className="w-4 h-4" />
                <span>{t('users.addUser')}</span>
              </button>
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="flex items-center space-x-2 border-b border-border/60 pb-1">
            <button
              type="button"
              onClick={() => setActiveTab('directory')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                activeTab === 'directory'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-surface-elevated'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>{t('users.tabDirectory')}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('matrix')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                activeTab === 'matrix'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-surface-elevated'
              }`}
            >
              <Key className="w-4 h-4" />
              <span>{t('users.tabRoleMatrix')}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                activeTab === 'security'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-surface-elevated'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span>{t('users.tabSecurity')}</span>
            </button>
          </div>

          {/* Tab 1: Directory */}
          {activeTab === 'directory' && (
            <div className="space-y-3">
              <div className="bg-surface border border-border rounded-xl p-3 shadow-md flex items-center justify-between gap-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder={t('common.search')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-surface-elevated border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="text-xs text-slate-400 shrink-0">
                  {t('users.totalAccounts')}{' '}
                  <span className="font-mono text-emerald-400 font-bold">{filteredUsers.length}</span>
                </div>
              </div>

              <UserTable
                users={filteredUsers}
                isLoading={isLoading}
                onEditUser={(u) => setEditingUser(u)}
                onDeleteUser={handleDelete}
                onManagePermissions={(u) => setMatrixUser(u)}
                onViewSessions={(u) => setSessionUser(u)}
              />
            </div>
          )}

          {/* Tab 2: Role Policy Matrix */}
          {activeTab === 'matrix' && <RolePresetsView />}

          {/* Tab 3: Security Telemetry Overview */}
          {activeTab === 'security' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-surface border border-border shadow-sm">
                  <div className="text-xs text-slate-400">{t('users.totalAccounts')}</div>
                  <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">{users.length}</div>
                </div>
                <div className="p-4 rounded-xl bg-surface border border-border shadow-sm">
                  <div className="text-xs text-slate-400">{t('users.activeAccount')}</div>
                  <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
                    {users.filter((u) => u.is_active).length}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-surface border border-border shadow-sm">
                  <div className="text-xs text-slate-400">{t('users.adminRole')}</div>
                  <div className="text-2xl font-bold font-mono text-purple-400 mt-1">
                    {users.filter((u) => u.role === 'admin').length}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-surface border border-border space-y-3 shadow-sm">
                <h3 className="font-semibold text-foreground text-sm flex items-center space-x-2">
                  <Lock className="w-4 h-4 text-emerald-400" />
                  <span>{t('users.activeSessions')}</span>
                </h3>
                <p className="text-xs text-slate-400">{t('users.sessionsSubtitle')}</p>
                <div className="divide-y divide-border/60">
                  {users.map((u) => (
                    <div key={u.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <div className="font-medium text-foreground text-xs">{u.username}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{u.email || u.role}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSessionUser(u)}
                        className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-surface-elevated hover:bg-surface border border-border text-xs text-slate-300 hover:text-emerald-400 transition"
                      >
                        <Smartphone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{t('users.viewSessions')}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Modals */}
          <CreateUserModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} onSuccess={loadUsers} />
          {editingUser && <EditUserModal isOpen={true} user={editingUser} onClose={() => setEditingUser(null)} onSuccess={loadUsers} />}
          {matrixUser && <PermissionMatrixModal isOpen={true} user={matrixUser} onClose={() => setMatrixUser(null)} onSuccess={loadUsers} />}
          {sessionUser && <UserSessionsModal isOpen={true} user={sessionUser} onClose={() => setSessionUser(null)} />}
          <DocumentTemplatesModal isOpen={isTemplatesOpen} onClose={() => setIsTemplatesOpen(false)} />
        </>
      )}
    </div>
  );
};
