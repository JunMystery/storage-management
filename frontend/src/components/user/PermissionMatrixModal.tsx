import React, { useEffect, useState, useMemo } from 'react';
import { Key, Shield, Save, Eye, RotateCcw } from 'lucide-react';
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
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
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
      .catch((err) => setError(err?.message || t('users.loadCatalogError')))
      .finally(() => setIsLoading(false));
  }, [isOpen, user, t]);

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
      setError(err?.message || t('users.savePermissionsError'));
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen || !user) return null;

  const footerContent = (
    <div className="flex items-center justify-between w-full">
      <div className="flex items-center space-x-3 text-xs text-slate-400 font-mono">
        <span className="text-emerald-400 font-bold">
          {selectedPerms.size}/{allPermIds.length} {t('users.permissionsCount')}
        </span>
        <span>•</span>
        <span>
          {allowedViews.length}/{AVAILABLE_VIEWS.length} {t('users.viewsSuffix')}
        </span>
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
      title={`${t('users.matrixTitle')}: ${user.username}`}
      subtitle={t('users.matrixSubtitle')}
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

      {/* Ribbon: User Identity + Quick Role Presets + Tab Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3 rounded-xl bg-surface-elevated/50 border border-border">
        {/* Navigation Tabs */}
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

        {/* Quick Role Presets */}
        <div className="flex items-center space-x-1.5 flex-wrap">
          <span className="text-[11px] font-semibold text-slate-400 mr-1">
            {t('users.quickAssign')}
          </span>
          {(['admin', 'manager', 'operator', 'viewer'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => applyRolePreset(r)}
              className="px-2.5 py-1 rounded-lg bg-surface hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/30 border border-border font-semibold text-[11px] transition uppercase tracking-wider cursor-pointer"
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
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-surface hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30 border border-border font-medium text-[11px] transition cursor-pointer text-slate-400"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{t('users.revokeAll')}</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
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
