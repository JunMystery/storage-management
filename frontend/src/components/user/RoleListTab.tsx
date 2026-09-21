import React, { useState } from 'react';
import { Shield, ShieldAlert, Users, Key, Edit2, Trash2, Plus, Search, Layers } from 'lucide-react';
import { RoleEntity } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { deleteRole } from '../../lib/api_roles';

interface RoleListTabProps {
  roles: RoleEntity[];
  isLoading: boolean;
  onRefresh: () => void;
  onOpenCreate: () => void;
  onOpenEdit: (role: RoleEntity) => void;
  onOpenPermissions: (role: RoleEntity) => void;
}

export const RoleListTab: React.FC<RoleListTabProps> = ({
  roles,
  isLoading,
  onRefresh,
  onOpenCreate,
  onOpenEdit,
  onOpenPermissions,
}) => {
  const { t } = useI18n();
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredRoles = roles.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      r.label.toLowerCase().includes(q) ||
      (r.description && r.description.toLowerCase().includes(q))
    );
  });

  const handleDelete = async (role: RoleEntity) => {
    if (role.name === 'admin') {
      alert(t('users.cannotDeleteAdminRole'));
      return;
    }
    if ((role.user_count || 0) > 0) {
      alert(t('users.cannotDeleteRoleWithUsers').replace('{count}', String(role.user_count)));
      return;
    }

    const confirmMsg = t('users.deleteRoleConfirm')
      .replace('{label}', role.label)
      .replace('{name}', role.name);
    if (!window.confirm(confirmMsg)) return;

    setDeletingId(role.id);
    try {
      await deleteRole(role.id);
      onRefresh();
    } catch (err: any) {
      alert(err?.message || 'Không thể xóa vai trò');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface p-3.5 rounded-2xl border border-border">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('users.searchRole')}
            className="w-full bg-surface-elevated border border-border rounded-xl pl-8 pr-3 py-1.5 text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <button
          type="button"
          onClick={onOpenCreate}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-900/30 transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t('users.addRole')}</span>
        </button>
      </div>

      {/* Grid of Roles */}
      {isLoading ? (
        <div className="py-24 text-center text-slate-400 font-mono text-xs animate-pulse">
          {t('common.loading')}
        </div>
      ) : filteredRoles.length === 0 ? (
        <div className="py-24 text-center text-slate-400 font-mono text-xs bg-surface rounded-2xl border border-border">
          {t('users.noRolesFound')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredRoles.map((role) => {
            const isProtected = role.name === 'admin';
            const hasUsers = (role.user_count || 0) > 0;
            const canDelete = !isProtected && !hasUsers;

            return (
              <div
                key={role.id}
                className="bg-surface border border-border hover:border-slate-600 rounded-2xl p-5 flex flex-col justify-between transition shadow-sm space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                        <span className="text-sm font-bold text-foreground">{role.label}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            role.is_system
                              ? 'bg-sky-500/10 text-sky-400 border-sky-500/30'
                              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          }`}
                        >
                          {role.is_system ? t('users.systemRoleBadge') : t('users.customRoleBadge')}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center space-x-2 text-slate-400 text-xs font-mono">
                        <span>@{role.name}</span>
                      </div>
                    </div>

                    <div className="p-2 rounded-xl bg-surface-elevated text-emerald-400 shrink-0">
                      {isProtected ? <ShieldAlert className="w-4 h-4 text-amber-400" /> : <Shield className="w-4 h-4" />}
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 mt-2.5 line-clamp-2 leading-relaxed">
                    {role.description || t('users.rolesSubtitle')}
                  </p>
                </div>

                {/* Metrics */}
                <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center space-x-1.5 font-mono">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-bold text-foreground">{role.user_count || 0}</span>
                    <span>users</span>
                  </div>

                  <div className="flex items-center space-x-2 font-mono text-[11px]">
                    <span className="flex items-center space-x-1 bg-surface-elevated px-2 py-0.5 rounded-lg">
                      <Key className="w-3 h-3 text-emerald-400" />
                      <span>{role.permissions?.length || 0} perms</span>
                    </span>
                    <span className="flex items-center space-x-1 bg-surface-elevated px-2 py-0.5 rounded-lg">
                      <Layers className="w-3 h-3 text-sky-400" />
                      <span>{role.allowed_views?.length || 0} views</span>
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 flex items-center justify-end space-x-2 border-t border-border/60">
                  <button
                    type="button"
                    onClick={() => onOpenPermissions(role)}
                    className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-xs font-semibold transition cursor-pointer"
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>{t('users.rolePermissionsConfig')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenEdit(role)}
                    title={t('users.editRole')}
                    className="p-1.5 rounded-xl bg-surface-elevated hover:bg-surface border border-border text-slate-300 hover:text-foreground transition cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    disabled={!canDelete || deletingId === role.id}
                    onClick={() => handleDelete(role)}
                    title={
                      isProtected
                        ? t('users.cannotDeleteAdminRole')
                        : hasUsers
                        ? t('users.cannotDeleteRoleWithUsers').replace('{count}', String(role.user_count))
                        : t('users.deleteRole')
                    }
                    className="p-1.5 rounded-xl bg-surface-elevated hover:bg-rose-500/20 border border-border hover:border-rose-500/30 text-slate-400 hover:text-rose-400 disabled:opacity-30 disabled:hover:bg-surface-elevated disabled:hover:text-slate-400 disabled:cursor-not-allowed transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
