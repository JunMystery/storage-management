import React, { useState, useMemo } from 'react';
import { PermissionGroup } from '../../types';
import { PermissionDomainRail } from './PermissionDomainRail';
import { PermissionToolbar, PermissionFilterType } from './PermissionToolbar';
import { PermissionCardGrid } from './PermissionCardGrid';
import { useI18n } from '../../i18n/useI18n';
import { getLocalizedDomain, getLocalizedPermission } from './permissionI18n';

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
  const [activeDomain, setActiveDomain] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<PermissionFilterType>('all');

  const allPermissions = useMemo(() => {
    return catalog.flatMap((group) => {
      const dInfo = getLocalizedDomain(t, group);
      return group.permissions.map((p) => {
        const pInfo = getLocalizedPermission(t, p);
        return {
          ...p,
          domain: group.domain,
          domainLabel: dInfo.label,
          localizedLabel: pInfo.label,
          localizedDesc: pInfo.description,
        };
      });
    });
  }, [catalog, t]);

  const dangerousCount = useMemo(
    () => allPermissions.filter((p) => p.is_dangerous).length,
    [allPermissions]
  );

  const handleBatchGrantAction = (action: 'view' | 'create') => {
    allPermissions.forEach((p) => {
      const isMatch =
        action === 'view'
          ? p.id.endsWith(':view') || p.id.includes(':view_')
          : p.id.endsWith(':create');
      if (isMatch && !selectedPermissions.has(p.id)) {
        onTogglePermission(p.id);
      }
    });
  };

  const handleRevokeDangerous = () => {
    allPermissions.forEach((p) => {
      if (p.is_dangerous && selectedPermissions.has(p.id)) {
        onTogglePermission(p.id);
      }
    });
  };

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    if (q.trim() && activeDomain !== 'all') {
      setActiveDomain('all');
    }
  };

  const displayedPermissions = useMemo(() => {
    return allPermissions.filter((perm) => {
      // 1. Domain Filter
      if (activeDomain !== 'all' && perm.domain !== activeDomain) {
        return false;
      }

      // 2. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          perm.id.toLowerCase().includes(q) ||
          perm.label.toLowerCase().includes(q) ||
          perm.description.toLowerCase().includes(q) ||
          perm.domainLabel.toLowerCase().includes(q) ||
          perm.localizedLabel.toLowerCase().includes(q) ||
          perm.localizedDesc.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // 3. Status/Action Filter
      const isGranted = selectedPermissions.has(perm.id);
      if (activeFilter === 'granted') return isGranted;
      if (activeFilter === 'revoked') return !isGranted;
      if (activeFilter === 'dangerous') return Boolean(perm.is_dangerous);
      if (activeFilter === 'view') return perm.id.endsWith(':view') || perm.id.includes(':view_');
      if (activeFilter === 'create') return perm.id.endsWith(':create');
      if (activeFilter === 'edit') {
        return !perm.id.endsWith(':view') && !perm.id.endsWith(':create') && !perm.id.endsWith(':delete');
      }

      return true;
    });
  }, [allPermissions, activeDomain, searchQuery, activeFilter, selectedPermissions]);

  return (
    <div className="flex flex-col border border-border rounded-2xl overflow-hidden bg-surface shadow-sm h-[58vh] min-h-[460px]">
      {/* Search and Action Toolbar */}
      <PermissionToolbar
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        onBatchGrantAction={handleBatchGrantAction}
        onRevokeDangerous={handleRevokeDangerous}
        allPermsCount={allPermissions.length}
        grantedCount={selectedPermissions.size}
        dangerousCount={dangerousCount}
      />

      {/* 2-Column Master-Detail Layout */}
      <div className="flex-1 flex overflow-hidden">
        <PermissionDomainRail
          catalog={catalog}
          activeDomain={activeDomain}
          selectedPermissions={selectedPermissions}
          onSelectDomain={setActiveDomain}
          onGrantAll={onSelectAll}
          onReset={onReset}
        />

        <PermissionCardGrid
          activeDomain={activeDomain}
          catalog={catalog}
          displayedPermissions={displayedPermissions}
          selectedPermissions={selectedPermissions}
          onTogglePermission={onTogglePermission}
          onToggleDomain={onToggleDomain}
          searchQuery={searchQuery}
        />
      </div>
    </div>
  );
};
