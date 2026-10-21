import React from 'react';
import { CheckSquare, Square, AlertTriangle, Check, X } from 'lucide-react';
import { PermissionGroup, PermissionItem } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { getLocalizedDomain, getLocalizedPermission } from './permissionI18n';

interface PermissionCardGridProps {
  activeDomain: string;
  catalog: PermissionGroup[];
  displayedPermissions: (PermissionItem & { domain: string; domainLabel: string })[];
  selectedPermissions: Set<string>;
  onTogglePermission: (permId: string) => void;
  onToggleDomain: (group: PermissionGroup, grant: boolean) => void;
  searchQuery: string;
}

const ACTION_COLORS: Record<string, string> = {
  view: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  create: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  edit: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  delete: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
};

export const PermissionCardGrid: React.FC<PermissionCardGridProps> = ({
  activeDomain,
  catalog,
  displayedPermissions,
  selectedPermissions,
  onTogglePermission,
  onToggleDomain,
  searchQuery,
}) => {
  const { t } = useI18n();

  const currentGroup = catalog.find((g) => g.domain === activeDomain);
  const currentDomainInfo = currentGroup ? getLocalizedDomain(t, currentGroup) : null;
  const currentDomainPermIds = currentGroup?.permissions.map((p) => p.id) || [];
  const currentDomainGranted = currentDomainPermIds.filter((id) => selectedPermissions.has(id)).length;
  const isAllCurrentDomainGranted =
    currentDomainPermIds.length > 0 && currentDomainGranted === currentDomainPermIds.length;

  const getActionVerb = (id: string): string => {
    if (id.endsWith(':view') || id.includes(':view_')) return t('users.actionView');
    if (id.endsWith(':create')) return t('users.actionCreate');
    if (id.endsWith(':delete')) return t('users.actionDelete');
    return t('users.actionEdit');
  };

  const getActionType = (id: string): 'view' | 'create' | 'edit' | 'delete' => {
    if (id.endsWith(':view') || id.includes(':view_')) return 'view';
    if (id.endsWith(':create')) return 'create';
    if (id.endsWith(':delete')) return 'delete';
    return 'edit';
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-surface-elevated/20">
      {/* Domain Header Banner */}
      <div className="px-5 py-3 bg-surface border-b border-border flex items-center justify-between shrink-0">
        <div>
          <h3 className="text-sm font-bold text-foreground flex items-center space-x-2">
            <span>{currentDomainInfo ? currentDomainInfo.label : t('users.allDomains')}</span>
            {currentGroup && (
              <span className="text-[11px] font-mono px-2 py-0.2 rounded-full bg-surface-elevated text-slate-400 font-normal">
                {currentDomainGranted}/{currentDomainPermIds.length} {t('users.permissionsCount')}
              </span>
            )}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {currentDomainInfo ? currentDomainInfo.description : t('users.permissionsHelpText')}
          </p>
        </div>

        {currentGroup && (
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => onToggleDomain(currentGroup, true)}
              disabled={isAllCurrentDomainGranted}
              className="flex items-center space-x-1 px-3 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-xs font-semibold disabled:opacity-40 transition cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{t('users.grantDomain')}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleDomain(currentGroup, false)}
              disabled={currentDomainGranted === 0}
              className="flex items-center space-x-1 px-3 py-1 rounded-lg bg-surface-elevated hover:bg-surface text-slate-300 border border-border text-xs font-semibold disabled:opacity-40 transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t('users.revokeDomain')}</span>
            </button>
          </div>
        )}
      </div>

      {/* Permissions Grid */}
      <div className="flex-1 overflow-y-auto p-5">
        {displayedPermissions.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-xs font-mono">
            {searchQuery ? `${t('users.noMatchingPermissions')} "${searchQuery}"` : t('users.noMatchingPermissions')}
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
            {displayedPermissions.map((perm) => {
              const isChecked = selectedPermissions.has(perm.id);
              const action = getActionType(perm.id);
              const actionBadgeClass = ACTION_COLORS[action] || 'bg-slate-800 text-slate-400 border-slate-700';
              const permInfo = getLocalizedPermission(t, perm);
              const domainInfo = getLocalizedDomain(t, {
                domain: perm.domain,
                label: perm.domainLabel,
                description: '',
              });

              return (
                <div
                  key={perm.id}
                  onClick={() => onTogglePermission(perm.id)}
                  className={`p-3.5 rounded-xl border transition-all select-none cursor-pointer flex items-start space-x-3 ${
                    isChecked
                      ? perm.is_dangerous
                        ? 'bg-rose-500/10 border-rose-500/40 text-foreground shadow-sm'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-foreground shadow-sm'
                      : 'bg-surface border-border hover:border-slate-500 text-slate-400'
                  }`}
                >
                  <div className="mt-0.5 shrink-0 text-emerald-400">
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-500" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <span className={`font-bold text-xs ${isChecked ? 'text-foreground' : 'text-slate-200'}`}>
                        {permInfo.label}
                      </span>
                      <div className="flex items-center space-x-1">
                        <span className={`px-1.5 py-0.2 rounded uppercase text-[9px] font-bold border ${actionBadgeClass}`}>
                          {getActionVerb(perm.id)}
                        </span>
                        {perm.is_dangerous && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center space-x-0.5">
                            <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                            <span>{t('users.dangerousAction')}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 mt-0.5">
                      <span className="font-mono text-[11px] text-slate-400">{perm.id}</span>
                      {activeDomain === 'all' && (
                        <span className="text-[10px] text-slate-400 font-sans">
                          • {domainInfo.label}
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                      {permInfo.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
