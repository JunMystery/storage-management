import React, { useState, useMemo } from 'react';
import { Search, AlertTriangle, Shield, CheckSquare, Square } from 'lucide-react';
import { PermissionGroup } from '../../types';
import { useI18n } from '../../i18n/useI18n';

interface UserGranularPermissionsEditorProps {
  catalog: PermissionGroup[];
  selectedPermissions: Set<string>;
  onTogglePermission: (permId: string) => void;
  onToggleDomain: (group: PermissionGroup, grant: boolean) => void;
  onSelectAll: () => void;
  onReset: () => void;
}

export const UserGranularPermissionsEditor: React.FC<UserGranularPermissionsEditorProps> = ({
  catalog,
  selectedPermissions,
  onTogglePermission,
  onToggleDomain,
  onSelectAll,
  onReset,
}) => {
  const { t } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'dangerous' | 'granted' | 'revoked'>('all');

  const allPermIds = useMemo(
    () => catalog.flatMap((g) => g.permissions.map((p) => p.id)),
    [catalog]
  );

  const dangerousCount = useMemo(
    () => catalog.flatMap((g) => g.permissions).filter((p) => p.is_dangerous).length,
    [catalog]
  );

  return (
    <div className="space-y-3.5 text-xs">
      {/* Search and Filters Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-surface-elevated/50 p-2.5 rounded-xl border border-border">
        <div className="relative flex-1 max-w-xs">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('users.searchPermissionsPlaceholder')}
            className="w-full bg-surface border border-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`px-2 py-1 rounded-md text-[11px] font-medium transition ${
              activeFilter === 'all'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'bg-surface text-slate-400 hover:text-foreground border border-border'
            }`}
          >
            {t('common.all')} ({allPermIds.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('dangerous')}
            className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 transition ${
              activeFilter === 'dangerous'
                ? 'bg-rose-500 text-white shadow-sm'
                : 'bg-surface text-rose-400 hover:text-rose-300 border border-border'
            }`}
          >
            <AlertTriangle className="w-3 h-3" />
            <span>{t('users.filterDangerous')} ({dangerousCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('granted')}
            className={`px-2 py-1 rounded-md text-[11px] font-medium transition ${
              activeFilter === 'granted'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'bg-surface text-slate-400 hover:text-foreground border border-border'
            }`}
          >
            {t('users.filterGranted')} ({selectedPermissions.size})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('revoked')}
            className={`px-2 py-1 rounded-md text-[11px] font-medium transition ${
              activeFilter === 'revoked'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'bg-surface text-slate-400 hover:text-foreground border border-border'
            }`}
          >
            {t('users.filterRevoked')} ({allPermIds.length - selectedPermissions.size})
          </button>

          <div className="h-4 w-px bg-border mx-1 hidden sm:block" />

          <button
            type="button"
            onClick={onSelectAll}
            className="text-[11px] text-emerald-400 hover:underline font-medium"
          >
            {t('users.grantAll')}
          </button>
          <span className="text-slate-600">|</span>
          <button
            type="button"
            onClick={onReset}
            className="text-[11px] text-slate-400 hover:text-rose-400 hover:underline font-medium"
          >
            {t('users.revokeAll')}
          </button>
        </div>
      </div>

      {/* Domain Groups Container */}
      <div className="space-y-3 max-h-[48vh] overflow-y-auto pr-1">
        {catalog.map((group) => {
          const matchingPerms = group.permissions.filter((p) => {
            const matchesQuery =
              !searchQuery ||
              p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.description.toLowerCase().includes(searchQuery.toLowerCase());
            if (!matchesQuery) return false;

            const isChecked = selectedPermissions.has(p.id);
            if (activeFilter === 'dangerous') return Boolean(p.is_dangerous);
            if (activeFilter === 'granted') return isChecked;
            if (activeFilter === 'revoked') return !isChecked;
            return true;
          });

          if (matchingPerms.length === 0) return null;

          const groupPermIds = group.permissions.map((p) => p.id);
          const grantedCount = groupPermIds.filter((id) => selectedPermissions.has(id)).length;
          const allGranted = grantedCount === groupPermIds.length;

          return (
            <div key={group.domain} className="p-3.5 rounded-xl bg-surface border border-border space-y-2.5">
              <div className="flex items-center justify-between border-b border-border/50 pb-2">
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <h4 className="font-bold text-foreground text-xs uppercase tracking-wide flex items-center gap-2">
                      <span>{group.label}</span>
                      <span className="font-mono text-[10px] text-slate-400 font-normal">
                        ({grantedCount}/{group.permissions.length} {t('users.permissionsCount')})
                      </span>
                    </h4>
                    <p className="text-[10px] text-slate-400 line-clamp-1">{group.description}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleDomain(group, !allGranted)}
                  className="text-[11px] text-emerald-400 hover:underline font-semibold shrink-0"
                >
                  {allGranted ? t('users.revokeDomain') : t('users.grantDomain')}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {matchingPerms.map((perm) => {
                  const isChecked = selectedPermissions.has(perm.id);
                  return (
                    <div
                      key={perm.id}
                      onClick={() => onTogglePermission(perm.id)}
                      className={`p-2.5 rounded-lg border cursor-pointer select-none transition-all flex items-start space-x-2.5 ${
                        isChecked
                          ? perm.is_dangerous
                            ? 'bg-rose-500/10 border-rose-500/40 text-foreground'
                            : 'bg-emerald-500/10 border-emerald-500/30 text-foreground'
                          : 'bg-surface-elevated/40 border-border/70 hover:border-slate-600 text-slate-400'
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
                        <div className="flex items-center justify-between gap-1 flex-wrap">
                          <span className={`font-semibold text-[11px] ${isChecked ? 'text-foreground' : 'text-slate-300'}`}>
                            {perm.label}
                          </span>
                          {perm.is_dangerous && (
                            <span className="px-1.5 py-0.2 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[9px] font-bold flex items-center space-x-0.5">
                              <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                              <span>{t('users.dangerousAction')}</span>
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[10px] text-slate-500 mt-0.5">{perm.id}</div>
                        <p className="text-[10px] text-slate-400 mt-1 line-clamp-1 leading-normal">
                          {perm.description}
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
    </div>
  );
};
