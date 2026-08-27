import React, { useState, useMemo } from 'react';
import { Location } from '../../types';
import { searchCollection } from '../../lib/searchEngine';
import { Folder, MapPin, Plus, Edit2, Trash2, ChevronRight, Search } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface FacilityTopologyNavProps {
  locations: Location[];
  selectedLocation: Location | null;
  isLoading: boolean;
  onSelectLocation: (loc: Location) => void;
  onOpenAddModal: (parentId?: string) => void;
  onOpenEditModal: (e: React.MouseEvent | null, loc: Location) => void;
  onDeleteLocation: (e: React.MouseEvent | null, loc: Location) => void;
}

const LOCATION_SEARCH_EXTRACTORS = [
  (l: Location) => [l.name, l.code, l.location_type, l.name_path, l.id_path],
];

export const FacilityTopologyNav: React.FC<FacilityTopologyNavProps> = ({
  locations,
  selectedLocation,
  isLoading,
  onSelectLocation,
  onOpenAddModal,
  onOpenEditModal,
  onDeleteLocation,
}) => {
  const { t } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLocations = useMemo(() => {
    return searchCollection(locations, searchQuery, LOCATION_SEARCH_EXTRACTORS);
  }, [locations, searchQuery]);

  return (
    <div className="bg-surface rounded-xl border border-border p-4 sm:p-5 shadow-lg flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <h3 className="font-bold text-white tracking-wide flex items-center space-x-2 text-sm">
          <Folder className="w-4 h-4 text-emerald-400" />
          <span>{t('locations.title')}</span>
        </h3>
        <button
          onClick={() => onOpenAddModal()}
          className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition"
        >
          <Plus className="w-3.5 h-3.5" /> {t('locations.addLocation')}
        </button>
      </div>

      {/* Instant Search Bar */}
      <div className="mt-3 relative">
        <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t('locations.searchLocations')}
          className="w-full bg-surface-elevated border border-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
        />
      </div>

      <div className="flex-1 overflow-y-auto mt-3 space-y-1 pr-1">
        {isLoading ? (
          <div className="text-xs text-slate-400 py-4 text-center">{t('common.loading')}</div>
        ) : filteredLocations.length === 0 ? (
          <div className="text-xs text-slate-400 py-8 text-center space-y-3">
            <p>{searchQuery ? 'No matching locations found.' : 'No locations configured yet.'}</p>
            {!searchQuery && (
              <button
                onClick={() => onOpenAddModal()}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold"
              >
                + {t('locations.addLocation')}
              </button>
            )}
          </div>
        ) : (
          filteredLocations.map((loc) => {
            const isRack = loc.location_type === 'rack';
            const isSelected = selectedLocation?.id === loc.id;
            const indentPadding = searchQuery ? 8 : (loc.level_depth || 0) * 14 + 8;

            return (
              <div
                key={loc.id}
                onClick={() => onSelectLocation(loc)}
                style={{ paddingLeft: `${indentPadding}px` }}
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
                      title={t('locations.addLocation')}
                      className="p-1 hover:text-emerald-400"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    onClick={(e) => onOpenEditModal(e, loc)}
                    title={t('common.edit')}
                    className="p-1 hover:text-sky-400"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => onDeleteLocation(e, loc)}
                    title={t('common.delete')}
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
