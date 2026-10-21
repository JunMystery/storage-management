import React, { useEffect, useState, useMemo } from 'react';
import { Users, Search, Smartphone, Lock, Building2 } from 'lucide-react';
import { User, RoleEntity } from '../types';
import { request } from '../lib/api';
import { getRoles } from '../lib/api_roles';
import { searchCollection } from '../lib/searchEngine';
import { CreateUserModal } from '../components/user/CreateUserModal';
import { EditUserModal } from '../components/user/EditUserModal';
import { UserDetailModal } from '../components/user/UserDetailModal';
import { UserTable } from '../components/user/UserTable';
import { RolePresetsView } from '../components/user/RolePresetsView';
import { RoleListTab } from '../components/user/RoleListTab';
import { RoleModal } from '../components/user/RoleModal';
import { RolePermissionMatrixModal } from '../components/user/RolePermissionMatrixModal';
import { PermissionMatrixModal } from '../components/user/PermissionMatrixModal';
import { UserSessionsModal } from '../components/user/UserSessionsModal';
import { DocumentTemplatesModal } from './admin/DocumentTemplatesModal';
import { UserTableToolbar } from './UserTableToolbar';
import { useI18n } from '../i18n/useI18n';
import { dialog } from '../context/DialogContext';
import { useAppNavigation } from '../context/NavigationContext';
import { useAuth } from '../context/AuthContext';
import { SubTabBar, TabItem } from '../components/common/SubTabBar';
import { DepartmentsView } from './admin/DepartmentsView';

const USER_SEARCH_EXTRACTORS = [
  (u: User) => [u.username, u.full_name, u.email, u.role],
];

type ActiveTab = 'directory' | 'roles' | 'matrix' | 'security';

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
  const [roles, setRoles] = useState<RoleEntity[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRolesLoading, setIsRolesLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [detailUser, setDetailUser] = useState<User | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [matrixUser, setMatrixUser] = useState<User | null>(null);
  const [sessionUser, setSessionUser] = useState<User | null>(null);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState<boolean>(false);

  const [isCreateRoleOpen, setIsCreateRoleOpen] = useState<boolean>(false);
  const [editingRole, setEditingRole] = useState<RoleEntity | null>(null);
  const [permsRole, setPermsRole] = useState<RoleEntity | null>(null);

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

  const loadRoles = async () => {
    setIsRolesLoading(true);
    try {
      const res = await getRoles();
      setRoles(res || []);
    } catch (err) {
      console.error('Failed to load roles:', err);
    } finally {
      setIsRolesLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
    loadRoles();
  }, []);

  const handleDelete = async (user: User) => {
    const ok = await dialog.confirm(t('users.deleteConfirmPrompt', { name: user.username }), 'danger');
    if (!ok) return;
    try {
      await request(`/api/v1/users/${user.id}`, { method: 'DELETE' });
      loadUsers();
      loadRoles();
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
          <UserTableToolbar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            isLoading={isLoading}
            onRefresh={loadUsers}
            onOpenCreate={() => setIsCreateOpen(true)}
            onOpenTemplates={() => setIsTemplatesOpen(true)}
          />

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
                onViewDetail={(u) => setDetailUser(u)}
                onEditUser={(u) => setEditingUser(u)}
                onDeleteUser={handleDelete}
                onManagePermissions={(u) => setMatrixUser(u)}
                onViewSessions={(u) => setSessionUser(u)}
              />
            </div>
          )}

          {/* Tab 2: Dynamic Roles Management */}
          {activeTab === 'roles' && (
            <RoleListTab
              roles={roles}
              isLoading={isRolesLoading}
              onRefresh={loadRoles}
              onOpenCreate={() => setIsCreateRoleOpen(true)}
              onOpenEdit={(r) => setEditingRole(r)}
              onOpenPermissions={(r) => setPermsRole(r)}
            />
          )}

          {/* Tab 3: Role Policy Matrix */}
          {activeTab === 'matrix' && <RolePresetsView />}

          {/* Tab 4: Security Telemetry Overview */}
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
                  <div className="text-xs text-slate-400">{t('users.roleHierarchy')}</div>
                  <div className="text-2xl font-bold font-mono text-purple-400 mt-1">{roles.length}</div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-surface border border-border shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-foreground flex items-center space-x-2">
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
                        className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-surface-elevated hover:bg-surface border border-border text-xs text-slate-300 hover:text-emerald-400 transition cursor-pointer"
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
          <CreateUserModal
            isOpen={isCreateOpen}
            onClose={() => setIsCreateOpen(false)}
            onSuccess={() => { loadUsers(); loadRoles(); }}
          />
          {detailUser && (
            <UserDetailModal
              isOpen={true}
              user={detailUser}
              onClose={() => setDetailUser(null)}
              onEditUser={(u) => setEditingUser(u)}
              onManagePermissions={(u) => setMatrixUser(u)}
              onViewSessions={(u) => setSessionUser(u)}
            />
          )}
          {editingUser && (
            <EditUserModal
              isOpen={true}
              user={editingUser}
              onClose={() => setEditingUser(null)}
              onSuccess={() => { loadUsers(); loadRoles(); }}
            />
          )}
          {matrixUser && (
            <PermissionMatrixModal
              isOpen={true}
              user={matrixUser}
              onClose={() => setMatrixUser(null)}
              onSuccess={loadUsers}
            />
          )}
          {sessionUser && (
            <UserSessionsModal
              isOpen={true}
              user={sessionUser}
              onClose={() => setSessionUser(null)}
            />
          )}
          <DocumentTemplatesModal isOpen={isTemplatesOpen} onClose={() => setIsTemplatesOpen(false)} />

          <RoleModal
            isOpen={isCreateRoleOpen || Boolean(editingRole)}
            role={editingRole}
            onClose={() => { setIsCreateRoleOpen(false); setEditingRole(null); }}
            onSuccess={() => { loadRoles(); loadUsers(); }}
          />
          {permsRole && (
            <RolePermissionMatrixModal
              isOpen={true}
              role={permsRole}
              onClose={() => setPermsRole(null)}
              onSuccess={() => { loadRoles(); loadUsers(); }}
            />
          )}
        </>
      )}
    </div>
  );
};
