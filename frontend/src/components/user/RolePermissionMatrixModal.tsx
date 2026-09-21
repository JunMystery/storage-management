import React, { useEffect, useState, useMemo } from 'react';
import { Key, Shield, Save, Eye, RefreshCw } from 'lucide-react';
import { RoleEntity, PermissionGroup } from '../../types';
import { getPermissionsCatalog } from '../../lib/api_users';
import { updateRole } from '../../lib/api_roles';
import { Modal } from '../common/Modal';
import { useI18n } from '../../i18n/useI18n';
import { AVAILABLE_VIEWS } from './constants';
import { UserGranularPermissionsEditor } from './UserGranularPermissionsEditor';
import { ViewPermissionsSelector } from './ViewPermissionsSelector';

interface RolePermissionMatrixModalProps {
  isOpen: boolean;
  role: RoleEntity | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const RolePermissionMatrixModal: React.FC<RolePermissionMatrixModalProps> = ({
  isOpen,
  role,
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<'permissions' | 'views'>('permissions');
  const [catalog, setCatalog] = useState<PermissionGroup[]>([]);
  const [selectedPerms, setSelectedPerms] = useState<Set<string>>(new Set());
  const [allowedViews, setAllowedViews] = useState<string[]>([]);
  const [syncUsers, setSyncUsers] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !role) return;
    setIsLoading(true);
    setError(null);
    setSyncUsers(false);

    setAllowedViews(
      role.allowed_views && role.allowed_views.length > 0
        ? role.allowed_views
        : AVAILABLE_VIEWS.map((v) => v.id)
    );
    setSelectedPerms(new Set(role.permissions || []));

    getPermissionsCatalog()
      .then((data) => setCatalog(data || []))
      .catch((err) => setError(err?.message || 'Failed to load permissions catalog'))
      .finally(() => setIsLoading(false));
  }, [isOpen, role]);

  const allPermIds = useMemo(
    () => catalog.flatMap((g) => g.permissions.map((p) => p.id)),
    [catalog]
  );

  const togglePerm = (permId: string) => {
    setSelectedPerms((prev) => {
      const next = new Set(prev);
      if (next.has(permId)) next.delete(permId);
      else next.add(permId);
      return next;
    });
  };

  const toggleDomain = (group: PermissionGroup, grant: boolean) => {
    setSelectedPerms((prev) => {
      const next = new Set(prev);
      group.permissions.forEach((p) => {
        if (grant) next.add(p.id);
        else next.delete(p.id);
      });
      return next;
    });
  };

  const toggleView = (viewId: string) => {
    setAllowedViews((prev) =>
      prev.includes(viewId) ? prev.filter((id) => id !== viewId) : [...prev, viewId]
    );
  };

  const handleSave = async () => {
    if (!role) return;
    setIsSaving(true);
    setError(null);
    try {
      await updateRole(role.id, {
        permissions: Array.from(selectedPerms),
        allowed_views: allowedViews,
        sync_users: syncUsers,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Có lỗi xảy ra khi cập nhật quyền vai trò');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen || !role) return null;

  const footerContent = (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-3">
      <div className="flex items-center space-x-2">
        {(role.user_count || 0) > 0 && (
          <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer select-none bg-surface-elevated/80 px-3 py-1.5 rounded-xl border border-border">
            <input
              type="checkbox"
              checked={syncUsers}
              onChange={(e) => setSyncUsers(e.target.checked)}
              className="rounded border-border text-emerald-500 focus:ring-emerald-500 cursor-pointer"
            />
            <span className="flex items-center space-x-1">
              <RefreshCw className={`w-3 h-3 text-emerald-400 ${syncUsers ? 'animate-spin' : ''}`} />
              <span>{t('users.syncUsersOption').replace('{count}', String(role.user_count || 0))}</span>
            </span>
          </label>
        )}
      </div>

      <div className="flex items-center space-x-2.5">
        <button
          type="button"
          onClick={onClose}
          disabled={isSaving}
          className="px-4 py-2 rounded-xl bg-surface-elevated hover:bg-surface border border-border text-slate-300 text-xs font-semibold cursor-pointer transition"
        >
          {t('common.cancel')}
        </button>
        <button
          type="button"
          disabled={isSaving}
          onClick={handleSave}
          className="flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-900/30 disabled:opacity-50 cursor-pointer transition"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{isSaving ? t('common.loading') : t('users.savePermissions')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${t('users.rolePermissionsConfig')}: ${role.label} (${role.name})`}
      subtitle={t('users.rolesSubtitle')}
      icon={<Key className="w-5 h-5 text-emerald-400" />}
      maxWidth="6xl"
      footer={footerContent}
      contentClassName="p-4 space-y-3"
    >
      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-surface-elevated/50 border border-border">
        <div className="flex items-center space-x-1 bg-surface p-1 rounded-xl border border-border">
          <button
            type="button"
            onClick={() => setActiveTab('permissions')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeTab === 'permissions'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
                : 'text-slate-400 hover:text-foreground hover:bg-surface-elevated'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>{t('users.tabGranularPermissions')}</span>
            <span className="font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300">
              {selectedPerms.size}/{allPermIds.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('views')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeTab === 'views'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
                : 'text-slate-400 hover:text-foreground hover:bg-surface-elevated'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{t('users.tabAllowedViews')}</span>
            <span className="font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-surface-elevated text-slate-400">
              {allowedViews.length}/{AVAILABLE_VIEWS.length}
            </span>
          </button>
        </div>

        <div className="text-xs text-slate-400 font-mono hidden md:block">
          {role.user_count || 0} {t('users.assignedUsersCount')}
        </div>
      </div>

      {isLoading ? (
        <div className="py-24 text-center text-slate-400 font-mono text-xs animate-pulse">
          {t('common.loading')}
        </div>
      ) : activeTab === 'permissions' ? (
        <UserGranularPermissionsEditor
          catalog={catalog}
          selectedPermissions={selectedPerms}
          onTogglePermission={togglePerm}
          onToggleDomain={toggleDomain}
          onSelectAll={() => setSelectedPerms(new Set(allPermIds))}
          onReset={() => setSelectedPerms(new Set())}
        />
      ) : (
        <ViewPermissionsSelector
          allowedViews={allowedViews}
          onToggleView={toggleView}
          onSelectAll={() => setAllowedViews(AVAILABLE_VIEWS.map((v) => v.id))}
          onReset={() => setAllowedViews([])}
        />
      )}
    </Modal>
  );
};
