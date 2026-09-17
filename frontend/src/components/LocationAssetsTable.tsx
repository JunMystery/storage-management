import React, { useState, useEffect } from 'react';
import { Location, Asset } from '../types';
import { request } from '../lib/api';
import { Plus, Edit, Trash2, Sparkles } from 'lucide-react';
import { SpatialLocationVisualizer } from './location/SpatialLocationVisualizer';
import { ShelfTierVisualizer } from './location/ShelfTierVisualizer';
import { BinMatrixVisualizer } from './location/BinMatrixVisualizer';
import { QuickPartitionModal } from './location/QuickPartitionModal';
import { DirectlyPlacedEquipmentTable } from './location/DirectlyPlacedEquipmentTable';
import { useI18n } from '../i18n/useI18n';

interface LocationAssetsTableProps {
  location: Location;
  childLocations?: Location[];
  allLocations?: Location[];
  allAssets?: Asset[];
  onSelectLocation?: (loc: Location) => void;
  onSelectAsset: (asset: Asset) => void;
  onOpenRelocate?: (asset?: Asset) => void;
  onOpenMount?: (asset?: Asset, rack?: Location) => void;
  onEditLocation?: () => void;
  onDeleteLocation?: () => void;
  onRefresh?: () => void;
}

export const LocationAssetsTable: React.FC<LocationAssetsTableProps> = ({
  location,
  childLocations = [],
  allLocations = [],
  allAssets = [],
  onSelectLocation,
  onSelectAsset,
  onOpenRelocate,
  onOpenMount,
  onEditLocation,
  onDeleteLocation,
  onRefresh,
}) => {
  const { t } = useI18n();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showPartitionModal, setShowPartitionModal] = useState<boolean>(false);

  const fetchLocationAssets = async () => {
    try {
      setIsLoading(true);
      const res = await request<Asset[]>(`/api/v1/assets?location_id=${location.id}`);
      setAssets(res || []);
    } catch (err) {
      console.error('Failed to load location assets:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLocationAssets();
  }, [location.id]);

  const hasSubLocations = childLocations.length > 0;
  const isShelf = location.location_type === 'shelf' || childLocations.some((c) => c.location_type === 'shelf_tier');
  const isBin = location.location_type === 'bin' || childLocations.some((c) => c.location_type === 'bin_slot');

  return (
    <div className="bg-surface rounded-xl border border-border p-5 shadow-xl flex flex-col h-full overflow-y-auto space-y-4">
      {/* Top Header & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <div className="flex items-center space-x-2.5">
            <h2 className="text-lg font-bold text-white tracking-wide">{location.name}</h2>
            <span className="bg-sky-500/10 text-sky-400 border border-sky-500/30 text-[11px] px-2.5 py-0.5 rounded-full capitalize font-semibold">
              {location.location_type}
            </span>
          </div>
          <span className="text-xs text-slate-400 font-mono mt-0.5 block">{location.name_path || location.name}</span>
        </div>

        <div className="flex items-center space-x-2">
          {['shelf', 'bin'].includes(location.location_type) && onOpenRelocate && (
            <button
              onClick={() => setShowPartitionModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-elevated hover:bg-slate-700 text-slate-300 border border-border rounded-xl text-xs font-semibold transition active:scale-95"
              title={t('locations.quickPartition')}
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-400" /> {t('locations.quickPartition')}
            </button>
          )}
          {onOpenRelocate && (
            <button
              onClick={() => onOpenRelocate()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow transition active:scale-95"
              title="Place multiple or single hardware assets here"
            >
              <Plus className="w-3.5 h-3.5" /> {t('locations.mountDevice')}
            </button>
          )}
          {onEditLocation && (
            <button
              onClick={onEditLocation}
              className="p-1.5 bg-surface-elevated hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
              title="Edit Location Profile"
            >
              <Edit className="w-4 h-4" />
            </button>
          )}
          {onDeleteLocation && (
            <button
              onClick={onDeleteLocation}
              className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-xl text-xs font-semibold transition"
              title="Delete Location"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 1. Rich Spatial Visualizer for Shelves, Bins, and Facilities */}
      {isShelf ? (
        <ShelfTierVisualizer
          shelf={location}
          allLocations={allLocations}
          allAssets={allAssets}
          onSelectLocation={onSelectLocation || (() => {})}
          onSelectAsset={onSelectAsset}
          onOpenRelocate={() => onOpenRelocate?.()}
          onOpenPartition={() => setShowPartitionModal(true)}
          onRefresh={onRefresh}
        />
      ) : isBin ? (
        <BinMatrixVisualizer
          bin={location}
          allLocations={allLocations}
          allAssets={allAssets}
          onSelectLocation={onSelectLocation || (() => {})}
          onSelectAsset={onSelectAsset}
          onOpenRelocate={() => onOpenRelocate?.()}
          onOpenPartition={() => setShowPartitionModal(true)}
          onRefresh={onRefresh}
        />
      ) : hasSubLocations && onSelectLocation ? (
        <SpatialLocationVisualizer
          location={location}
          childLocations={childLocations}
          locationAssets={assets}
          allAssets={allAssets}
          onSelectLocation={onSelectLocation}
          onSelectAsset={onSelectAsset}
          onOpenRelocate={() => onOpenRelocate?.()}
          onOpenMount={(rack) => onOpenMount?.(undefined, rack)}
        />
      ) : null}

      {/* Quick Partition Modal Host */}
      {showPartitionModal && (
        <QuickPartitionModal
          location={location}
          isOpen={showPartitionModal}
          onClose={() => setShowPartitionModal(false)}
          onSuccess={() => {
            fetchLocationAssets();
            onRefresh?.();
          }}
        />
      )}

      {/* 2. Direct Hardware Assets Placed on this Location Node */}
      <DirectlyPlacedEquipmentTable
        assets={assets}
        locationName={location.name}
        isLoading={isLoading}
        onSelectAsset={onSelectAsset}
        onOpenMount={onOpenMount ? (a) => onOpenMount(a) : undefined}
        onOpenRelocate={onOpenRelocate ? (a) => onOpenRelocate(a) : undefined}
      />
    </div>
  );
};
