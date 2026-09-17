import React from 'react';
import { Location } from '../../types';
import {
  ChevronRight,
  ChevronDown,
  Plus,
  Edit2,
  Trash2,
  Server,
  Layers,
  Grid,
  Box,
  MapPin,
} from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

export const getLocationIcon = (type: string) => {
  switch (type) {
    case 'rack':
      return <Server className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />;
    case 'shelf':
      return <Layers className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />;
    case 'shelf_tier':
      return <Layers className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />;
    case 'compartment':
      return <Box className="w-3.5 h-3.5 text-violet-400 flex-shrink-0" />;
    case 'bin':
      return <Grid className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />;
    case 'bin_slot':
      return <Box className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />;
    default:
      return <MapPin className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />;
  }
};

interface TopologyTreeNodeProps {
  location: Location;
  isSelected: boolean;
  hasChildren: boolean;
  isExpanded: boolean;
  isDirectMatch: boolean;
  onSelect: (loc: Location) => void;
  onToggleExpand: (e: React.MouseEvent, id: string) => void;
  onOpenAddModal?: (parentId?: string) => void;
  onOpenEditModal?: (e: React.MouseEvent | null, loc: Location) => void;
  onDeleteLocation?: (e: React.MouseEvent | null, loc: Location) => void;
}

export const TopologyTreeNode: React.FC<TopologyTreeNodeProps> = ({
  location,
  isSelected,
  hasChildren,
  isExpanded,
  isDirectMatch,
  onSelect,
  onToggleExpand,
  onOpenAddModal,
  onOpenEditModal,
  onDeleteLocation,
}) => {
  const { t } = useI18n();
  const isRack = location.location_type === 'rack';
  const indentPadding = (location.level_depth || 0) * 14 + 6;

  return (
    <div
      onClick={() => onSelect(location)}
      style={{ paddingLeft: `${indentPadding}px` }}
      className={`group py-1.5 px-2.5 rounded-lg text-xs font-medium flex items-center justify-between cursor-pointer transition-colors ${
        isSelected
          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
          : isDirectMatch
          ? 'bg-emerald-950/40 text-white border border-emerald-500/50 shadow-sm'
          : isRack
          ? 'text-slate-300 hover:bg-surface-elevated'
          : 'text-slate-400 hover:text-white'
      }`}
    >
      <div className="flex items-center space-x-1.5 truncate">
        {hasChildren ? (
          <button
            type="button"
            onClick={(e) => onToggleExpand(e, location.id)}
            className="p-0.5 -ml-1 text-slate-400 hover:text-white rounded transition"
            title={isExpanded ? t('locations.collapse') : t('locations.expand')}
          >
            {isExpanded ? (
              <ChevronDown className="w-3 h-3 text-slate-400" />
            ) : (
              <ChevronRight className="w-3 h-3 text-slate-400" />
            )}
          </button>
        ) : (
          <span className="w-3 h-3 -ml-1 inline-block" />
        )}

        {getLocationIcon(location.location_type)}

        <span className={`truncate ${isDirectMatch ? 'font-bold text-emerald-300' : ''}`}>
          {location.name}
        </span>

        <span className="text-[10px] text-slate-500 font-mono">
          ({isRack ? `${location.capacity_total || 42}U` : location.code || location.location_type})
        </span>

        {isDirectMatch && (
          <span className="px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded text-[9px] font-mono font-bold">
            {t('locations.match')}
          </span>
        )}
      </div>

      <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {!isRack && onOpenAddModal && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenAddModal(location.id);
            }}
            title={t('locations.addLocation')}
            className="p-1 hover:text-emerald-400"
          >
            <Plus className="w-3 h-3" />
          </button>
        )}
        {onOpenEditModal && (
          <button
            onClick={(e) => onOpenEditModal(e, location)}
            title={t('common.edit')}
            className="p-1 hover:text-sky-400"
          >
            <Edit2 className="w-3 h-3" />
          </button>
        )}
        {onDeleteLocation && (
          <button
            onClick={(e) => onDeleteLocation(e, location)}
            title={t('common.delete')}
            className="p-1 hover:text-rose-400"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}
        <ChevronRight className="w-3 h-3 text-slate-500 ml-0.5" />
      </div>
    </div>
  );
};
