import React, { useState, useMemo, useEffect } from 'react';
import { Location, Department } from '../../types';
import { filterLocationTree } from '../../utils/locationTreeFilter';
import { TopologyTreeNode } from './TopologyTreeNode';
import { DepartmentTopologyGroup } from './DepartmentTopologyGroup';
import {
  Folder,
  Plus,
  ChevronsDown,
  ChevronsUp,
  Search,
  Building2,
} from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface FacilityTopologyNavProps {
  locations: Location[];
  selectedLocation: Location | null;
  departments?: Department[];
  selectedDepartment?: Department | null;
  isAllDepartmentsMode?: boolean;
  isLoading: boolean;
  onSelectLocation: (loc: Location | null) => void;
  onSelectDepartment?: (dept: Department | null) => void;
  onOpenAddModal?: (parentId?: string, targetDeptId?: string) => void;
  onOpenEditModal?: (e: React.MouseEvent | null, loc: Location) => void;
  onDeleteLocation?: (e: React.MouseEvent | null, loc: Location) => void;
}

export const FacilityTopologyNav: React.FC<FacilityTopologyNavProps> = ({
  locations,
  selectedLocation,
  departments = [],
  selectedDepartment,
  isAllDepartmentsMode = false,
  isLoading,
  onSelectLocation,
  onSelectDepartment,
  onOpenAddModal,
  onOpenEditModal,
  onDeleteLocation,
}) => {
  const { t } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [expandedDeptIds, setExpandedDeptIds] = useState<Set<string>>(new Set());

  // Expand all department nodes by default
  useEffect(() => {
    if (departments.length > 0 && expandedDeptIds.size === 0) {
      setExpandedDeptIds(new Set(departments.map((d) => d.id)));
    }
  }, [departments]);

  // Map of locationId -> children count
  const childCountMap = useMemo(() => {
    const map = new Map<string, number>();
    locations.forEach((loc) => {
      if (loc.parent_id) {
        map.set(loc.parent_id, (map.get(loc.parent_id) || 0) + 1);
      }
    });
    return map;
  }, [locations]);

  // Initial expansion: expand root locations only (facilities/sites)
  useEffect(() => {
    if (locations.length > 0 && expandedIds.size === 0) {
      const initial = new Set<string>();
      locations.forEach((l) => {
        if (!l.parent_id || l.level_depth === 0) {
          initial.add(l.id);
        }
      });
      setExpandedIds(initial);
    }
  }, [locations]);

  // Auto-expand ancestors when selected location changes
  useEffect(() => {
    if (selectedLocation?.parent_id) {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        let currId: string | undefined = selectedLocation.parent_id;
        const visited = new Set<string>();
        while (currId && !visited.has(currId)) {
          visited.add(currId);
          next.add(currId);
          const parent = locations.find((l) => l.id === currId);
          currId = parent?.parent_id;
        }
        return next;
      });
    }
  }, [selectedLocation, locations]);

  const toggleExpand = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleDeptExpand = (deptId: string) => {
    setExpandedDeptIds((prev) => {
      const next = new Set(prev);
      if (next.has(deptId)) next.delete(deptId);
      else next.add(deptId);
      return next;
    });
  };

  const expandAll = () => {
    const all = new Set<string>();
    locations.forEach((l) => all.add(l.id));
    setExpandedIds(all);
    setExpandedDeptIds(new Set(departments.map((d) => d.id)));
  };

  const collapseAll = () => {
    setExpandedIds(new Set());
    setExpandedDeptIds(new Set());
  };

  // Smart Search Path Filtering: Only keep direct ancestry line and target matches
  const { visibleLocations, matchingIds } = useMemo(() => {
    const isSearching = searchQuery.trim().length > 0;
    if (isSearching) {
      const result = filterLocationTree(locations, searchQuery);
      return {
        visibleLocations: result.visibleLocations,
        matchingIds: result.matchingIds,
      };
    }

    const locMap = new Map<string, Location>();
    locations.forEach((l) => locMap.set(l.id, l));

    const visible = locations.filter((loc) => {
      let curr = loc;
      while (curr.parent_id) {
        if (!expandedIds.has(curr.parent_id)) {
          return false;
        }
        const parent = locMap.get(curr.parent_id);
        if (!parent) break;
        curr = parent;
      }
      return true;
    });

    return {
      visibleLocations: visible,
      matchingIds: new Set<string>(),
    };
  }, [locations, searchQuery, expandedIds]);

  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="bg-surface rounded-xl border border-border p-4 sm:p-5 shadow-lg flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <h3 className="font-bold text-white tracking-wide flex items-center space-x-2 text-sm">
          <Folder className="w-4 h-4 text-emerald-400" />
          <span>{t('locations.title')}</span>
        </h3>
        {onOpenAddModal && (
          <button
            onClick={() => onOpenAddModal()}
            className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition"
          >
            <Plus className="w-3.5 h-3.5" /> {t('locations.addLocation')}
          </button>
        )}
      </div>

      {/* Instant Search Bar & Expand/Collapse All Toolbar */}
      <div className="mt-3 flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('locations.searchLocations')}
            className="w-full bg-surface-elevated border border-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
          />
        </div>
        <button
          type="button"
          onClick={expandAll}
          title={t('locations.expandAll')}
          className="p-1.5 bg-surface-elevated hover:bg-slate-700 text-slate-300 border border-border rounded-lg transition"
        >
          <ChevronsDown className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={collapseAll}
          title={t('locations.collapseAll')}
          className="p-1.5 bg-surface-elevated hover:bg-slate-700 text-slate-300 border border-border rounded-lg transition"
        >
          <ChevronsUp className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Path indicator during search */}
      {isSearching && (
        <div className="mt-2 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-[10px] text-emerald-400 flex items-center justify-between font-mono">
          <span>{t('locations.nodesOnDirectPath', { count: visibleLocations.length })}</span>
          <span className="font-bold">{t('locations.matchesCount', { count: matchingIds.size })}</span>
        </div>
      )}

      <div className="flex-1 overflow-y-auto mt-3 space-y-1 pr-1">
        {!searchQuery && (
          <div
            onClick={() => {
              if (onSelectDepartment) onSelectDepartment(null);
              onSelectLocation(null);
            }}
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg cursor-pointer transition text-xs select-none mb-1 border ${
              selectedLocation === null && !selectedDepartment
                ? 'bg-emerald-500/15 text-emerald-400 font-bold border-emerald-500/30 shadow-sm'
                : 'text-slate-300 hover:bg-surface-elevated/80 hover:text-white border-transparent'
            }`}
          >
            <Building2 className={`w-3.5 h-3.5 shrink-0 ${selectedLocation === null && !selectedDepartment ? 'text-emerald-400' : 'text-slate-400'}`} />
            <span className="truncate">{t('locations.allLocationsOverview')}</span>
          </div>
        )}
        {isLoading ? (
          <div className="text-xs text-slate-400 py-4 text-center">{t('common.loading')}</div>
        ) : visibleLocations.length === 0 ? (
          <div className="text-xs text-slate-400 py-8 text-center space-y-3">
            <p>{searchQuery ? t('locations.noMatchingLocations') : t('locations.noLocationsConfigured')}</p>
            {!searchQuery && onOpenAddModal && (
              <button
                onClick={() => onOpenAddModal()}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold"
              >
                + {t('locations.addLocation')}
              </button>
            )}
          </div>
        ) : isAllDepartmentsMode && departments.length > 0 && !searchQuery ? (
          departments.map((dept) => {
            const deptLocs = visibleLocations.filter((l) => l.department_id === dept.id);
            return (
              <DepartmentTopologyGroup
                key={dept.id}
                department={dept}
                locations={deptLocs}
                childCountMap={childCountMap}
                selectedLocation={selectedLocation}
                selectedDepartment={selectedDepartment}
                isExpanded={expandedDeptIds.has(dept.id)}
                expandedIds={expandedIds}
                matchingIds={matchingIds}
                isSearching={isSearching}
                onSelectLocation={(loc) => {
                  if (loc && onSelectDepartment) onSelectDepartment(null);
                  onSelectLocation(loc);
                }}
                onSelectDepartment={onSelectDepartment}
                onToggleDeptExpand={toggleDeptExpand}
                onToggleNodeExpand={toggleExpand}
                onOpenAddModal={onOpenAddModal}
                onOpenEditModal={onOpenEditModal}
                onDeleteLocation={onDeleteLocation}
              />
            );
          })
        ) : (
          visibleLocations.map((loc) => (
            <TopologyTreeNode
              key={loc.id}
              location={loc}
              isSelected={selectedLocation?.id === loc.id}
              hasChildren={(childCountMap.get(loc.id) || 0) > 0}
              isExpanded={isSearching || expandedIds.has(loc.id)}
              isDirectMatch={matchingIds.has(loc.id)}
              onSelect={(loc) => {
                if (onSelectDepartment) onSelectDepartment(null);
                onSelectLocation(loc);
              }}
              onToggleExpand={toggleExpand}
              onOpenAddModal={onOpenAddModal}
              onOpenEditModal={onOpenEditModal}
              onDeleteLocation={onDeleteLocation}
            />
          ))
        )}
      </div>
    </div>
  );
};
