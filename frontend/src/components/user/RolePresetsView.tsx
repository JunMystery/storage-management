import React, { useEffect, useState } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, Layers, Table } from 'lucide-react';
import { PermissionGroup } from '../../types';
import { getPermissionsCatalog } from '../../lib/api_users';
import { PermissionHierarchyView } from './PermissionHierarchyView';
import { useI18n } from '../../i18n/useI18n';

const ROLES = ['admin', 'manager', 'operator', 'viewer'] as const;

export const RolePresetsView: React.FC = () => {
  const { t } = useI18n();
  const [catalog, setCatalog] = useState<PermissionGroup[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'hierarchy' | 'table'>('hierarchy');

  useEffect(() => {
    setIsLoading(true);
    getPermissionsCatalog()
      .then((data) => setCatalog(data || []))
      .catch((err) => console.error('Failed to load catalog:', err))
      .finally(() => setIsLoading(false));
  }, []);

  const hasRolePermission = (role: string, permId: string): boolean => {
    if (role === 'admin') return true;
    if (role === 'manager') {
      return !permId.startsWith('system:') || permId === 'system:export';
    }
    if (role === 'operator') {
      const allowed = [
        'assets:read', 'assets:create', 'assets:update', 'assets:mount', 'assets:unmount',
        'inventory:read', 'inventory:adjust', 'inventory:transfer',
        'procurement:read', 'audits:read', 'audits:conduct',
        'locations:read', 'locations:update', 'vendors:read', 'reports:read',
      ];
      return allowed.includes(permId);
    }
    return permId.endsWith(':read');
  };

  return (
    <div className="space-y-4">
      {/* Role Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {ROLES.map((r) => (
          <div key={r} className="p-4 rounded-xl bg-surface border border-border space-y-2 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-foreground uppercase tracking-wider text-xs">
                {t(`users.${r}` as any)}
              </span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-[11px] text-slate-400 line-clamp-2">
              {t(`users.${r}RoleDesc` as any)}
            </p>
          </div>
        ))}
      </div>

      {/* Sub-mode Navigation: Hierarchy vs Table */}
      <div className="flex items-center justify-between border-b border-border/60 pb-2">
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setViewMode('hierarchy')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              viewMode === 'hierarchy'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-surface-elevated'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{t('users.hierarchyMode')}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              viewMode === 'table'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-surface-elevated'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>{t('users.tableMode')}</span>
          </button>
        </div>
      </div>

      {/* Dynamic View Mode Content */}
      {isLoading ? (
        <div className="p-12 text-center text-slate-400 font-mono text-xs">
          {t('common.loading')}
        </div>
      ) : viewMode === 'hierarchy' ? (
        <PermissionHierarchyView
          catalog={catalog}
          hasRolePermission={hasRolePermission}
        />
      ) : (
        <div className="table-container">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="table-head-row">
                <tr>
                  <th className="table-head-cell">{t('users.permissions')}</th>
                  <th className="table-head-cell text-center">Admin</th>
                  <th className="table-head-cell text-center">Manager</th>
                  <th className="table-head-cell text-center">Operator</th>
                  <th className="table-head-cell text-center">Viewer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-foreground">
                {catalog.map((group) => (
                  <React.Fragment key={group.domain}>
                    <tr className="bg-surface-elevated/60 font-semibold text-slate-300">
                      <td colSpan={5} className="px-4 py-2 uppercase tracking-wide text-[11px] text-emerald-400">
                        {group.label} &bull; <span className="text-slate-400 font-normal">{group.description}</span>
                      </td>
                    </tr>
                    {group.permissions.map((perm) => (
                      <tr key={perm.id} className="hover:bg-surface-elevated/30 transition">
                        <td className="px-4 py-2 font-mono text-slate-300">
                          <div className="font-semibold text-foreground">{perm.id}</div>
                          <div className="text-[10px] text-slate-500">{perm.description || perm.label}</div>
                        </td>
                        {ROLES.map((r) => {
                          const allowed = hasRolePermission(r, perm.id);
                          return (
                            <td key={r} className="px-4 py-2 text-center">
                              {allowed ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 inline" />
                              ) : (
                                <XCircle className="w-4 h-4 text-slate-600 inline" />
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
