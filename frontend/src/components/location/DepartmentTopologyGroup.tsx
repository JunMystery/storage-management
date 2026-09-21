import React from 'react';
import { Department, Location } from '../../types';
import { TopologyTreeNode } from './TopologyTreeNode';
import { ChevronRight, ChevronDown, Building2, Plus } from 'lucide-react';

interface DepartmentTopologyGroupProps {
  department: Department;
  locations: Location[];
  childCountMap: Map<string, number>;
  selectedLocation: Location | null;
  selectedDepartment?: Department | null;
  isExpanded: boolean;
  expandedIds: Set<string>;
  matchingIds: Set<string>;
  isSearching: boolean;
  onSelectLocation: (loc: Location | null) => void;
  onSelectDepartment?: (dept: Department) => void;
  onToggleDeptExpand: (deptId: string) => void;
  onToggleNodeExpand: (e: React.MouseEvent, id: string) => void;
  onOpenAddModal?: (parentId?: string, targetDeptId?: string) => void;
  onOpenEditModal?: (e: React.MouseEvent | null, loc: Location) => void;
  onDeleteLocation?: (e: React.MouseEvent | null, loc: Location) => void;
}

export const DepartmentTopologyGroup: React.FC<DepartmentTopologyGroupProps> = ({
  department,
  locations,
  childCountMap,
  selectedLocation,
  selectedDepartment,
  isExpanded,
  expandedIds,
  matchingIds,
  isSearching,
  onSelectLocation,
  onSelectDepartment,
  onToggleDeptExpand,
  onToggleNodeExpand,
  onOpenAddModal,
  onOpenEditModal,
  onDeleteLocation,
}) => {
  const isDeptSelected = selectedDepartment?.id === department.id && selectedLocation === null;
  const sitesCount = locations.filter((l) => !l.parent_id || l.level_depth === 0).length;

  return (
    <div className="mb-2">
      {/* Virtual Department Root Node */}
      <div
        onClick={() => {
          if (onSelectDepartment) onSelectDepartment(department);
        }}
        className={`group flex items-center justify-between px-2 py-1.5 rounded-xl cursor-pointer transition select-none border ${
          isDeptSelected
            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 font-bold shadow-sm'
            : 'bg-surface-elevated/60 hover:bg-surface-hover border-border/60 text-slate-200'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleDeptExpand(department.id);
            }}
            className="p-1 hover:bg-surface rounded text-slate-400 hover:text-white transition shrink-0"
          >
            {isExpanded ? <ChevronDown className="w-3.5 h-3.5 text-emerald-400" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
          <Building2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold truncate tracking-tight">{department.name}</span>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-surface border border-border/50 text-slate-400 shrink-0">
            {department.code}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 ml-2">
          <span className="text-[10px] text-slate-400 font-mono">
            {sitesCount} site{sitesCount !== 1 ? 's' : ''}
          </span>
          {onOpenAddModal && (
            <button
              type="button"
              title="Thêm Site cho phòng ban"
              onClick={(e) => {
                e.stopPropagation();
                onOpenAddModal(undefined, department.id);
              }}
              className="p-1 text-slate-400 hover:text-emerald-400 hover:bg-surface rounded transition opacity-0 group-hover:opacity-100"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Child Sites & Facilities */}
      {isExpanded && (
        <div className="pl-2 ml-3 border-l border-border/50 space-y-0.5 mt-1">
          {locations.length === 0 ? (
            <div className="py-2 px-3 text-[11px] text-slate-500 italic">
              Chưa có Site nào trong phòng ban này
            </div>
          ) : (
            locations.map((loc) => (
              <TopologyTreeNode
                key={loc.id}
                location={loc}
                isSelected={selectedLocation?.id === loc.id}
                hasChildren={(childCountMap.get(loc.id) || 0) > 0}
                isExpanded={isSearching || expandedIds.has(loc.id)}
                isDirectMatch={matchingIds.has(loc.id)}
                onSelect={onSelectLocation}
                onToggleExpand={onToggleNodeExpand}
                onOpenAddModal={onOpenAddModal}
                onOpenEditModal={onOpenEditModal}
                onDeleteLocation={onDeleteLocation}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
};
