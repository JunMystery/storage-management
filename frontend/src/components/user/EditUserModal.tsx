import React, { useState, useEffect } from 'react';
import { AlertCircle, UserCheck, Shield, Eye } from 'lucide-react';
import { User, Role, PermissionGroup } from '../../types';
import { request } from '../../lib/api';
import { getPermissionsCatalog } from '../../lib/api_users';
import { Modal } from '../common/Modal';
import { AVAILABLE_VIEWS } from '../UserModals';
import { ViewPermissionsSelector } from './ViewPermissionsSelector';
import { UserGranularPermissionsEditor } from './UserGranularPermissionsEditor';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';
import { dialog } from '../../context/DialogContext';

interface EditUserModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onSuccess: () => void;
}

const ROLE_OPTIONS: ComboBoxOption[] = [
  { value: 'admin', label: 'Administrator', sublabel: 'Full Access' },
  { value: 'manager', label: 'Manager', sublabel: 'Approve & Audit' },
  { value: 'operator', label: 'Operator', sublabel: 'Operations' },
  { value: 'viewer', label: 'Viewer', sublabel: 'Read-Only' },
];

const STATUS_OPTIONS: ComboBoxOption[] = [
  { value: 'true', label: 'Active Account', sublabel: 'Allowed to Login' },
  { value: 'false', label: 'Disabled / Revoked', sublabel: 'Access Blocked' },
];

export const EditUserModal: React.FC<EditUserModalProps> = ({ isOpen, user, onClose, onSuccess }) => {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<'permissions' | 'views'>('permissions');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('operator');
  const [isActive, setIsActive] = useState(true);
  const [allowedViews, setAllowedViews] = useState<string[]>([]);
  const [catalog, setCatalog] = useState<PermissionGroup[]>([]);
  const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !user) return;
    setFullName(user.full_name || '');
    setEmail(user.email || '');
    setRole(user.role || 'operator');
    setIsActive(user.is_active ?? true);
    setAllowedViews(
      user.allowed_views && user.allowed_views.length > 0
        ? user.allowed_views
        : AVAILABLE_VIEWS.map((v) => v.id)
    );

    getPermissionsCatalog()
      .then((data) => {
        setCatalog(data || []);
        if (user.permissions && user.permissions.length > 0) {
          setSelectedPermissions(new Set(user.permissions));
        } else {
          const allIds = (data || []).flatMap((g) => g.permissions.map((p) => p.id));
          setSelectedPermissions(new Set(user.role === 'admin' ? allIds : []));
        }
      })
      .catch((err) => console.error('Failed to load permissions catalog:', err));
  }, [isOpen, user]);

  if (!isOpen || !user) return null;

  const allPermIds = catalog.flatMap((g) => g.permissions.map((p) => p.id));

const getRolePresetPerms = (r: Role, all: string[]): string[] => {
  if (r === 'admin') return all;
  if (r === 'manager') return [...all.filter((p) => !p.startsWith('system:')), 'system:export', 'system:logs'];
  if (r === 'operator') return ['assets:view', 'assets:create', 'assets:edit', 'assets:mount', 'inventory:view', 'inventory:create', 'inventory:edit', 'inventory:adjust', 'locations:view', 'procurement:view', 'procurement:create', 'procurement:receive', 'logistics:view', 'logistics:transfer', 'logistics:putaway', 'audits:view', 'audits:create', 'audits:scan', 'system:export'];
  return all.filter((p) => p.endsWith(':view') || p === 'system:export');
};

  const handleRoleChange = async (newRole: Role) => {
    setRole(newRole);
    const ok = await dialog.confirm(t('users.roleChangeConfirm'));
    if (ok) {
      setSelectedPermissions(new Set(getRolePresetPerms(newRole, allPermIds)));
      setAllowedViews(newRole === 'admin' || newRole === 'manager' ? AVAILABLE_VIEWS.map((v) => v.id) : AVAILABLE_VIEWS.filter((v) => v.id !== 'users').map((v) => v.id));
    }
  };

  const togglePermission = (permId: string) => {
    setSelectedPermissions((prev) => {
      const next = new Set(prev);
      if (next.has(permId)) next.delete(permId); else next.add(permId);
      return next;
    });
  };

  const toggleDomain = (group: PermissionGroup, grant: boolean) => {
    setSelectedPermissions((prev) => {
      const next = new Set(prev);
      group.permissions.forEach((p) => (grant ? next.add(p.id) : next.delete(p.id)));
      return next;
    });
  };

  const toggleView = (viewId: string) => {
    setAllowedViews((prev) => (prev.includes(viewId) ? prev.filter((id) => id !== viewId) : [...prev, viewId]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await request<User>(`/api/v1/users/${user.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          full_name: fullName,
          email,
          role,
          is_active: isActive,
          allowed_views: allowedViews,
          permissions: Array.from(selectedPermissions),
        }),
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to update user');
    } finally {
      setIsSubmitting(false);
    }
  };

  const footerContent = (
    <div className="flex items-center justify-between w-full">
      <span className="text-[11px] text-slate-400 font-mono">
        {selectedPermissions.size}/{allPermIds.length} {t('users.permissionsCount')} | {allowedViews.length}/{AVAILABLE_VIEWS.length} views
      </span>
      <div className="flex space-x-3">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-xl text-xs font-medium text-foreground bg-surface-elevated hover:bg-surface border border-border transition"
        >
          {t('common.cancel')}
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition"
        >
          {isSubmitting ? t('common.loading') : t('common.save')}
        </button>
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${t('common.edit')}: ${user.username}`}
      subtitle={t('users.subtitle')}
      icon={<UserCheck className="w-5 h-5 text-emerald-400" />}
      maxWidth="2xl"
      footer={footerContent}
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Basic Information */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Full Name *</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Email Address *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">{t('users.roleHierarchy')}</label>
            <ComboBox
              options={ROLE_OPTIONS}
              value={role}
              onChange={(v) => handleRoleChange(v as Role)}
              placeholder={t('users.selectRole')}
              searchPlaceholder={t('users.searchRole')}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">{t('users.accountStatus')}</label>
            <ComboBox
              options={STATUS_OPTIONS}
              value={String(isActive)}
              onChange={(v) => setIsActive(v === 'true')}
              placeholder={t('users.accountStatus')}
              searchPlaceholder={t('users.searchStatus')}
            />
          </div>
        </div>

        {/* Tab Navigation for Access Control */}
        <div className="pt-2 border-t border-border">
          <div className="flex space-x-2 border-b border-border/80 pb-1 mb-3">
            <button
              type="button"
              onClick={() => setActiveTab('permissions')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'permissions'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-foreground hover:bg-surface-elevated'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{t('users.tabGranularPermissions')}</span>
              <span className="font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 ml-1">
                {selectedPermissions.size}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('views')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'views'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-foreground hover:bg-surface-elevated'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{t('users.tabAllowedViews')}</span>
              <span className="font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-surface-elevated text-slate-400 ml-1">
                {allowedViews.length}
              </span>
            </button>
          </div>

          {activeTab === 'permissions' ? (
            <UserGranularPermissionsEditor
              catalog={catalog}
              selectedPermissions={selectedPermissions}
              onTogglePermission={togglePermission}
              onToggleDomain={toggleDomain}
              onSelectAll={() => setSelectedPermissions(new Set(allPermIds))}
              onReset={() => setSelectedPermissions(new Set())}
            />
          ) : (
            <ViewPermissionsSelector
              allowedViews={allowedViews}
              onToggleView={toggleView}
              onSelectAll={() => setAllowedViews(AVAILABLE_VIEWS.map((v) => v.id))}
              onReset={() => setAllowedViews([])}
            />
          )}
        </div>
      </form>
    </Modal>
  );
};
