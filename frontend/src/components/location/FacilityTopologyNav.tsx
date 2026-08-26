import React from 'react';
import { Location } from '../../types';
import { Folder, MapPin, Plus, Edit2, Trash2, ChevronRight } from 'lucide-react';

interface FacilityTopologyNavProps {
  locations: Location[];
  selectedLocation: Location | null;
  isLoading: boolean;
  onSelectLocation: (loc: Location) => void;
  onOpenAddModal: (parentId?: string) => void;
  onOpenEditModal: (e: React.MouseEvent | null, loc: Location) => void;
  onDeleteLocation: (e: React.MouseEvent | null, loc: Location) => void;
}

export const FacilityTopologyNav: React.FC<FacilityTopologyNavProps> = ({
  locations,
  selectedLocation,
  isLoading,
  onSelectLocation,
  onOpenAddModal,
  onOpenEditModal,
  onDeleteLocation,
}) => {
  return (
    <div className="bg-surface rounded-xl border border-border p-5 shadow-lg flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <h3 className="font-bold text-white tracking-wide flex items-center space-x-2">
          <Folder className="w-5 h-5 text-emerald-400" />
          <span>Facility Topology</span>
        </h3>
        <button
          onClick={() => onOpenAddModal()}
          className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition"
        >
          <Plus className="w-3.5 h-3.5" /> Add Location
        </button>
      </div>

      <div className="flex-1 overflow-y-auto mt-4 space-y-1 pr-1">
        {isLoading ? (
          <div className="text-xs text-slate-400 py-4 text-center">Loading spatial tree...</div>
        ) : locations.length === 0 ? (
          <div className="text-xs text-slate-400 py-8 text-center space-y-3">
            <p>No locations configured yet.</p>
            <button
              onClick={() => onOpenAddModal()}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold"
            >
              + Create Site / Room
            </button>
          </div>
        ) : (
          locations.map((loc) => {
            const isRack = loc.location_type === 'rack';
            const isSelected = selectedLocation?.id === loc.id;
            return (
              <div
                key={loc.id}
                onClick={() => onSelectLocation(loc)}
                style={{ paddingLeft: `${loc.level_depth * 14 + 8}px` }}
                className={`group py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-between cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : isRack
                    ? 'text-slate-300 hover:bg-surface-elevated'
                    : 'text-slate-400 hover:text-white font-semibold'
                }`}
              >
                <div className="flex items-center space-x-2 truncate">
                  <MapPin className={`w-3.5 h-3.5 flex-shrink-0 ${isRack ? 'text-emerald-400' : 'text-sky-400'}`} />
                  <span className="truncate">{loc.name}</span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    ({isRack ? `${loc.capacity_total || 42}U` : loc.location_type})
                  </span>
                </div>

                <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {!isRack && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onOpenAddModal(loc.id); }}
                      title="Add child location"
                      className="p-1 hover:text-emerald-400"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    onClick={(e) => onOpenEditModal(e, loc)}
                    title="Edit Location"
                    className="p-1 hover:text-sky-400"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => onDeleteLocation(e, loc)}
                    title="Delete Location"
                    className="p-1 hover:text-rose-400"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 ml-1" />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
