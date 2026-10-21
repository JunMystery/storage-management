import React from 'react';
import {
  Server,
  Package,
  Layers,
  ShoppingCart,
  Truck,
  ClipboardCheck,
  Briefcase,
  Users,
  ShieldAlert,
  FolderTree,
} from 'lucide-react';
import { PermissionGroup } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { getLocalizedDomain } from './permissionI18n';

interface PermissionDomainRailProps {
  catalog: PermissionGroup[];
  activeDomain: string;
  selectedPermissions: Set<string>;
  onSelectDomain: (domain: string) => void;
  onGrantAll: () => void;
  onReset: () => void;
}

const DOMAIN_ICONS: Record<string, React.ReactNode> = {
  assets: <Server className="w-4 h-4" />,
  inventory: <Package className="w-4 h-4" />,
  locations: <Layers className="w-4 h-4" />,
  procurement: <ShoppingCart className="w-4 h-4" />,
  logistics: <Truck className="w-4 h-4" />,
  audits: <ClipboardCheck className="w-4 h-4" />,
  vendors: <Briefcase className="w-4 h-4" />,
  users: <Users className="w-4 h-4" />,
  system: <ShieldAlert className="w-4 h-4" />,
};

export const PermissionDomainRail: React.FC<PermissionDomainRailProps> = ({
  catalog,
  activeDomain,
  selectedPermissions,
  onSelectDomain,
  onGrantAll,
  onReset,
}) => {
  const { t } = useI18n();

  const allPermIds = catalog.flatMap((g) => g.permissions.map((p) => p.id));
  const totalGranted = selectedPermissions.size;

  return (
    <div className="w-64 border-r border-border bg-surface-elevated/40 flex flex-col shrink-0">
      <div className="p-3 border-b border-border/70 flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
        <span>{t('users.domainGroupsCount')} ({catalog.length})</span>
        <div className="flex items-center space-x-1.5 text-[11px]">
          <button
            type="button"
            onClick={onGrantAll}
            className="text-emerald-400 hover:text-emerald-300 transition font-medium cursor-pointer hover:underline"
          >
            {t('users.grantAll')}
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={onReset}
            className="text-slate-400 hover:text-rose-400 transition font-medium cursor-pointer hover:underline"
          >
            {t('users.revokeAll')}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {/* All Domains Option */}
        <button
          type="button"
          onClick={() => onSelectDomain('all')}
          className={`w-full text-left p-2.5 rounded-xl transition flex items-center justify-between cursor-pointer ${
            activeDomain === 'all'
              ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold'
              : 'hover:bg-surface text-slate-300 border border-transparent'
          }`}
        >
          <div className="flex items-center space-x-2.5 min-w-0 pr-2">
            <span className={activeDomain === 'all' ? 'text-emerald-400' : 'text-slate-400'}>
              <FolderTree className="w-4 h-4" />
            </span>
            <span className="text-xs truncate">{t('users.allDomains')}</span>
          </div>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
              totalGranted === allPermIds.length
                ? 'bg-emerald-500/20 text-emerald-300 font-bold'
                : totalGranted > 0
                ? 'bg-surface text-slate-300'
                : 'bg-surface-elevated text-slate-500'
            }`}
          >
            {totalGranted}/{allPermIds.length}
          </span>
        </button>

        {/* Individual Domain Groups */}
        {catalog.map((group) => {
          const domainInfo = getLocalizedDomain(t, group);
          const groupPermIds = group.permissions.map((p) => p.id);
          const grantedCount = groupPermIds.filter((id) => selectedPermissions.has(id)).length;
          const isSelected = activeDomain === group.domain;
          const isFullyGranted = grantedCount === groupPermIds.length && groupPermIds.length > 0;

          return (
            <button
              key={group.domain}
              type="button"
              onClick={() => onSelectDomain(group.domain)}
              className={`w-full text-left p-2.5 rounded-xl transition flex items-center justify-between cursor-pointer ${
                isSelected
                  ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold'
                  : 'hover:bg-surface text-slate-300 border border-transparent'
              }`}
            >
              <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                <span className={isSelected ? 'text-emerald-400' : 'text-slate-400'}>
                  {DOMAIN_ICONS[group.domain] || <Layers className="w-4 h-4" />}
                </span>
                <span className="text-xs truncate">{domainInfo.label}</span>
              </div>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                  isFullyGranted
                    ? 'bg-emerald-500/20 text-emerald-300 font-bold'
                    : grantedCount > 0
                    ? 'bg-surface text-slate-300'
                    : 'bg-surface-elevated text-slate-500'
                }`}
              >
                {grantedCount}/{group.permissions.length}
              </span>
            </button>
          );
        })}
      </div>

      <div className="p-3 bg-surface/80 border-t border-border/70 text-xs flex items-center justify-between">
        <span className="text-slate-400 font-medium">{t('users.assignedCount')}</span>
        <span className="font-bold font-mono text-emerald-400 text-xs">
          {totalGranted} / {allPermIds.length}
        </span>
      </div>
    </div>
  );
};
