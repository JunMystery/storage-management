import React, { useEffect, useState, useMemo } from 'react';
import { Key, Shield, Save, Eye } from 'lucide-react';
import { User, PermissionGroup, Role } from '../../types';
import { getPermissionsCatalog, updateUserPermissions } from '../../lib/api_users';
import { Modal } from '../common/Modal';
import { useI18n } from '../../i18n/useI18n';
import { AVAILABLE_VIEWS } from './constants';
import { UserGranularPermissionsEditor } from './UserGranularPermissionsEditor';
import { ViewPermissionsSelector } from './ViewPermissionsSelector';

interface PermissionMatrixModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const PermissionMatrixModal: React.FC<PermissionMatrixModalProps> = ({
  isOpen,
  user,
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<'permissions' | 'views'>('permissions');
  const [catalog, setCatalog] = useState<PermissionGroup[]>([]);
  const [selectedPerms, setSelectedPerms] = useState<Set<string>>(new Set());
  const [allowedViews, setAllowedViews] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !user) return;
    setIsLoading(true);
    setError(null);
    setAllowedViews(
      user.allowed_views && user.allowed_views.length > 0
        ? user.allowed_views
        : AVAILABLE_VIEWS.map((v) => v.id)
    );

    getPermissionsCatalog()
      .then((data) => {
        setCatalog(data || []);
        if (user.permissions && user.permissions.length > 0) {
          setSelectedPerms(new Set(user.permissions));
        } else {
          const all = (data || []).flatMap((g) => g.permissions.map((p) => p.id));
          setSelectedPerms(new Set(user.role === 'admin' ? all : []));
        }
      })
      .catch((err) => setError(err?.message || 'Failed to load permissions catalog'))
      .finally(() => setIsLoading(false));
  }, [isOpen, user]);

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

  const applyRolePreset = (roleType: Role) => {
    if (roleType === 'admin') {
      setSelectedPerms(new Set(allPermIds));
      setAllowedViews(AVAILABLE_VIEWS.map((v) => v.id));
    } else if (roleType === 'manager') {
      const managerPerms = allPermIds.filter((p) => !p.startsWith('system:'));
      managerPerms.push('system:export');
      setSelectedPerms(new Set(managerPerms));
      setAllowedViews(AVAILABLE_VIEWS.map((v) => v.id));
    } else if (roleType === 'operator') {
      const opPerms = [
        'assets:view', 'assets:create', 'assets:edit', 'assets:mount',
        'inventory:view', 'inventory:create', 'inventory:edit', 'inventory:adjust',
        'locations:view', 'procurement:view', 'procurement:create', 'procurement:receive',
        'logistics:view', 'logistics:transfer', 'logistics:putaway',
        'audits:view', 'audits:create', 'audits:scan', 'system:export',
      ];
      setSelectedPerms(new Set(opPerms));
      setAllowedViews(AVAILABLE_VIEWS.filter((v) => v.id !== 'users').map((v) => v.id));
    } else {
      const viewerPerms = allPermIds.filter((p) => p.endsWith(':view') || p === 'system:export');
      setSelectedPerms(new Set(viewerPerms));
      setAllowedViews(AVAILABLE_VIEWS.filter((v) => v.id !== 'users').map((v) => v.id));
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    setError(null);
    try {
      await updateUserPermissions(user.id, {
        permissions: Array.from(selectedPerms),
        allowed_views: allowedViews,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save permissions');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen || !user) return null;

  const footerContent = (
    <div className="flex items-center justify-between w-full">
      <span className="text-[11px] text-slate-400 font-mono">
        {selectedPerms.size}/{allPermIds.length} {t('users.permissionsCount')} | {allowedViews.length}/{AVAILABLE_VIEWS.length} views
      </span>
      <div className="flex items-center space-x-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-xl bg-surface-elevated hover:bg-surface border border-border text-slate-300 font-semibold cursor-pointer"
        >
          {t('common.cancel')}
        </button>
        <button
          type="button"
          disabled={isSaving}
          onClick={handleSave}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-900/30 disabled:opacity-50 cursor-pointer"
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
      title={`${t('users.matrixTitle')}: ${user.username}`}
      subtitle={t('users.matrixSubtitle')}
      icon={<Key className="w-5 h-5 text-emerald-400" />}
      maxWidth="2xl"
      footer={footerContent}
    >
      <div className="space-y-3.5 text-xs">
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
            {error}
          </div>
        )}

        {/* Quick Role Presets Bar */}
        <div className="p-3 rounded-xl bg-surface border border-border space-y-2">
          <div className="flex items-center justify-between text-slate-300 font-semibold">
            <span className="flex items-center space-x-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t('users.rolePresets')}</span>
            </span>
            <span className="font-mono text-emerald-400 text-[11px]">
              {t('users.activePermissions')}: {selectedPerms.size}/{allPermIds.length}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['admin', 'manager', 'operator', 'viewer'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => applyRolePreset(r)}
                className="px-2.5 py-1 rounded-lg bg-surface-elevated hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/30 border border-border font-medium text-[11px] transition uppercase tracking-wider cursor-pointer"
              >
                {t(`users.${r}` as any)}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setSelectedPerms(new Set());
                setAllowedViews([]);
              }}
              className="px-2.5 py-1 rounded-lg bg-surface-elevated hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30 border border-border font-medium text-[11px] transition cursor-pointer text-slate-400"
            >
              {t('users.revokeAll')}
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-2 border-b border-border/80 pb-1">
          <button
            type="button"
            onClick={() => setActiveTab('permissions')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'permissions'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-foreground hover:bg-surface-elevated'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>{t('users.tabGranularPermissions')}</span>
            <span className="font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 ml-1">
              {selectedPerms.size}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('views')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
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

        {/* Content Area */}
        {isLoading ? (
          <div className="py-12 text-center text-slate-400 font-mono">{t('common.loading')}</div>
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
      </div>
    </Modal>
  );
};
