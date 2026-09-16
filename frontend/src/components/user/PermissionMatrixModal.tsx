import React, { useEffect, useState, useMemo } from 'react';
import { Key, Shield, AlertTriangle, CheckSquare, Square, Save, RotateCcw } from 'lucide-react';
import { User, PermissionGroup } from '../../types';
import { getPermissionsCatalog, updateUserPermissions } from '../../lib/api_users';
import { Modal } from '../common/Modal';
import { useI18n } from '../../i18n/useI18n';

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
  const [catalog, setCatalog] = useState<PermissionGroup[]>([]);
  const [selectedPerms, setSelectedPerms] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setIsLoading(true);
    setError(null);
    getPermissionsCatalog()
      .then((data) => {
        setCatalog(data || []);
        if (user?.permissions && user.permissions.length > 0) {
          setSelectedPerms(new Set(user.permissions));
        } else {
          // Default: all permissions if user has none specified (e.g. admin legacy)
          const all = (data || []).flatMap((g) => g.permissions.map((p) => p.id));
          setSelectedPerms(new Set(user?.role === 'admin' ? all : []));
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

  const applyRolePreset = (roleType: 'admin' | 'manager' | 'operator' | 'viewer') => {
    if (roleType === 'admin') {
      setSelectedPerms(new Set(allPermIds));
    } else if (roleType === 'manager') {
      const managerPerms = allPermIds.filter((p) => !p.startsWith('system:'));
      managerPerms.push('system:export');
      setSelectedPerms(new Set(managerPerms));
    } else if (roleType === 'operator') {
      const opPerms = [
        'assets:read', 'assets:create', 'assets:update', 'assets:mount', 'assets:unmount',
        'inventory:read', 'inventory:adjust', 'inventory:transfer',
        'procurement:read', 'audits:read', 'audits:conduct',
        'locations:read', 'locations:update', 'vendors:read', 'reports:read',
      ];
      setSelectedPerms(new Set(opPerms));
    } else {
      const viewerPerms = allPermIds.filter((p) => p.endsWith(':read'));
      setSelectedPerms(new Set(viewerPerms));
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    setError(null);
    try {
      await updateUserPermissions(user.id, {
        permissions: Array.from(selectedPerms),
        allowed_views: user.allowed_views || [],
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${t('users.matrixTitle')}: ${user.username}`}
      subtitle={t('users.matrixSubtitle')}
      icon={<Key className="w-5 h-5 text-emerald-400" />}
      maxWidth="2xl"
    >
      <div className="space-y-4 text-xs">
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
            <span className="font-mono text-emerald-400">
              {t('users.activePermissions')}: {selectedPerms.size}/{allPermIds.length}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['admin', 'manager', 'operator', 'viewer'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => applyRolePreset(r)}
                className="px-2.5 py-1 rounded-lg bg-surface-elevated hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/30 border border-border font-medium text-[11px] transition uppercase tracking-wider"
              >
                {t(`users.${r}` as any)}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedPerms(new Set())}
              className="px-2.5 py-1 rounded-lg bg-surface-elevated hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30 border border-border font-medium text-[11px] transition"
            >
              <RotateCcw className="w-3 h-3 inline mr-1" />
              {t('users.revokeAll')}
            </button>
          </div>
        </div>

        {/* Domains and Granular Permissions */}
        {isLoading ? (
          <div className="py-12 text-center text-slate-400 font-mono">{t('common.loading')}</div>
        ) : (
          <div className="space-y-3 max-h-[55vh] overflow-y-auto pr-1">
            {catalog.map((group) => {
              const groupPermIds = group.permissions.map((p) => p.id);
              const grantedCount = groupPermIds.filter((id) => selectedPerms.has(id)).length;
              const allGranted = grantedCount === groupPermIds.length;

              return (
                <div key={group.domain} className="p-3 rounded-xl bg-surface border border-border space-y-2.5">
                  <div className="flex items-center justify-between border-b border-border/50 pb-2">
                    <div>
                      <span className="font-bold text-foreground text-sm uppercase tracking-wide">
                        {group.label}
                      </span>
                      <p className="text-[11px] text-slate-400">{group.description}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-[11px] text-slate-400">
                        {grantedCount}/{groupPermIds.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleDomain(group, !allGranted)}
                        className="text-[11px] text-emerald-400 hover:underline font-semibold"
                      >
                        {allGranted ? t('users.revokeAll') : t('users.grantAll')}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {group.permissions.map((perm) => {
                      const isChecked = selectedPerms.has(perm.id);
                      return (
                        <div
                          key={perm.id}
                          onClick={() => togglePerm(perm.id)}
                          className={`p-2 rounded-lg border cursor-pointer transition flex items-start space-x-2 ${
                            isChecked
                              ? 'bg-emerald-500/5 border-emerald-500/30'
                              : 'bg-surface-elevated/40 border-border hover:border-slate-600'
                          }`}
                        >
                          <div className="mt-0.5 shrink-0 text-emerald-400">
                            {isChecked ? (
                              <CheckSquare className="w-3.5 h-3.5" />
                            ) : (
                              <Square className="w-3.5 h-3.5 text-slate-500" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center space-x-1.5 flex-wrap">
                              <span className="font-mono font-semibold text-foreground text-[11px]">
                                {perm.id}
                              </span>
                              {perm.is_dangerous && (
                                <span className="px-1.5 py-0.2 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[9px] font-bold flex items-center space-x-0.5">
                                  <AlertTriangle className="w-2.5 h-2.5" />
                                  <span>{t('users.dangerousAction')}</span>
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 line-clamp-1">
                              {perm.description || perm.label}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end space-x-2 pt-2 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-surface-elevated hover:bg-surface border border-border text-slate-300 font-semibold"
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSave}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-900/30 disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? t('common.loading') : t('users.savePermissions')}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
