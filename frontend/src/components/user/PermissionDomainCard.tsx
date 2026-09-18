import React from 'react';
import { AlertTriangle, CheckSquare, Square } from 'lucide-react';
import { PermissionGroup } from '../../types';
import { useI18n } from '../../i18n/useI18n';

interface PermissionDomainCardProps {
  group: PermissionGroup;
  selectedPerms: Set<string>;
  onTogglePerm: (permId: string) => void;
  onToggleDomain: (group: PermissionGroup, grant: boolean) => void;
}

export const PermissionDomainCard: React.FC<PermissionDomainCardProps> = ({
  group,
  selectedPerms,
  onTogglePerm,
  onToggleDomain,
}) => {
  const { t } = useI18n();
  const groupPermIds = group.permissions.map((p) => p.id);
  const grantedCount = groupPermIds.filter((id) => selectedPerms.has(id)).length;
  const allGranted = grantedCount === groupPermIds.length;

  return (
    <div className="p-3 rounded-xl bg-surface border border-border space-y-2.5">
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
            onClick={() => onToggleDomain(group, !allGranted)}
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
              onClick={() => onTogglePerm(perm.id)}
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
};
