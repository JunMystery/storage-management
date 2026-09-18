import React, { useState, useMemo } from 'react';
import { Location, Asset } from '../types';
import { useI18n } from '../i18n/useI18n';
import { api } from '../lib/api';
import { RackTelemetryBar } from './location/RackTelemetryBar';
import { RackFaceCanvas } from './location/RackFaceCanvas';
import { RackZeroUCanvas } from './location/RackZeroUCanvas';
import { RackElevationToolbar } from './location/RackElevationToolbar';
import { MoveVertical, AlertCircle } from 'lucide-react';

interface RackElevationProps {
  rack: Location;
  assets: Asset[];
  onSelectAsset: (asset: Asset) => void;
  onMountSlot?: (uSlot: number) => void;
  onMountZeroU?: (side: 'left' | 'right') => void;
  onOpenShiftModal?: (asset: Asset) => void;
  onRefresh?: () => void;
}

export const RackElevation: React.FC<RackElevationProps> = ({
  rack,
  assets,
  onSelectAsset,
  onMountSlot,
  onMountZeroU,
  onOpenShiftModal,
  onRefresh,
}) => {
  const { t } = useI18n();
  const totalU = rack.capacity_total || 42;
  const uSlots = useMemo(() => Array.from({ length: totalU }, (_, i) => totalU - i), [totalU]);

  const [selectedView, setSelectedView] = useState<'front' | 'rear' | 'split'>('front');
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [quickShiftAsset, setQuickShiftAsset] = useState<Asset | null>(null);
  const [isShifting, setIsShifting] = useState<boolean>(false);
  const [shiftError, setShiftError] = useState<string>('');

  const filteredAssetIds = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const q = searchQuery.toLowerCase();
    return new Set(
      assets
        .filter(
          (a) =>
            a.asset_tag.toLowerCase().includes(q) ||
            a.model_name.toLowerCase().includes(q) ||
            a.manufacturer.toLowerCase().includes(q) ||
            a.serial_number.toLowerCase().includes(q) ||
            (a.primary_ip && a.primary_ip.toLowerCase().includes(q))
        )
        .map((a) => a.id)
    );
  }, [assets, searchQuery]);

  const handleQuickSlotMove = async (u: number, face: 'front' | 'rear') => {
    if (!quickShiftAsset) return;
    const height = quickShiftAsset.rack_unit_height || 1;
    if (u < 1 || u + height - 1 > totalU) {
      setShiftError(t('locations.slotCollisionAlert'));
      return;
    }

    try {
      setIsShifting(true);
      setShiftError('');
      await api.shiftAssetInRack(quickShiftAsset.id, {
        rack_unit_start: u,
        rack_unit_height: height,
        rack_face: quickShiftAsset.rack_face || face,
      });
      setQuickShiftAsset(null);
      if (onRefresh) onRefresh();
    } catch (err: any) {
      setShiftError(err.message || 'Failed to move asset');
    } finally {
      setIsShifting(false);
    }
  };

  return (
    <div className="bg-surface rounded-xl border border-border p-5 shadow-2xl flex flex-col h-full overflow-hidden">
      {/* Header Toolbar */}
      <RackElevationToolbar
        rackName={rack.name}
        rackNamePath={rack.name_path}
        totalU={totalU}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        selectedView={selectedView}
        onSelectedViewChange={setSelectedView}
        isEditMode={isEditMode}
        onToggleEditMode={() => setIsEditMode(!isEditMode)}
      />

      {/* Rack Telemetry Bar */}
      <div className="mt-3">
        <RackTelemetryBar rack={rack} assets={assets} />
      </div>

      {/* Quick Shift Active Banner */}
      {quickShiftAsset && (
        <div className="mb-3 p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MoveVertical className="w-4 h-4 animate-bounce text-cyan-400" />
            <span>
              {t('locations.quickShiftMode')}: <strong>{quickShiftAsset.manufacturer} {quickShiftAsset.model_name}</strong> (U{quickShiftAsset.rack_unit_start})
            </span>
          </div>
          <button
            onClick={() => {
              setQuickShiftAsset(null);
              setShiftError('');
            }}
            className="px-2.5 py-1 bg-surface rounded-lg text-[10px] font-semibold border border-cyan-500/40 text-cyan-300 hover:text-white"
          >
            {t('locations.cancelShift')}
          </button>
        </div>
      )}

      {shiftError && (
        <div className="mb-3 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{shiftError}</span>
        </div>
      )}

      {/* 2D Elevation Canvas */}
      <div className="flex-1 overflow-y-auto pr-1">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch">
          <RackZeroUCanvas
            side="left"
            assets={assets}
            isEditMode={isEditMode}
            onSelectAsset={onSelectAsset}
            onMountZeroU={(side) => onMountZeroU && onMountZeroU(side)}
          />

          <div className="flex-1 w-full min-w-0">
            {selectedView === 'split' ? (
              <div className="flex flex-col md:flex-row gap-4">
                <RackFaceCanvas
                  face="front"
                  totalU={totalU}
                  uSlots={uSlots}
                  assets={assets}
                  filteredAssetIds={filteredAssetIds}
                  quickShiftAsset={quickShiftAsset}
                  isEditMode={isEditMode}
                  isShifting={isShifting}
                  onSelectAsset={onSelectAsset}
                  onQuickShiftToggle={(a) => setQuickShiftAsset(quickShiftAsset?.id === a.id ? null : a)}
                  onOpenShiftModal={onOpenShiftModal}
                  onQuickSlotMove={handleQuickSlotMove}
                  onMountSlot={onMountSlot}
                />
                <RackFaceCanvas
                  face="rear"
                  totalU={totalU}
                  uSlots={uSlots}
                  assets={assets}
                  filteredAssetIds={filteredAssetIds}
                  quickShiftAsset={quickShiftAsset}
                  isEditMode={isEditMode}
                  isShifting={isShifting}
                  onSelectAsset={onSelectAsset}
                  onQuickShiftToggle={(a) => setQuickShiftAsset(quickShiftAsset?.id === a.id ? null : a)}
                  onOpenShiftModal={onOpenShiftModal}
                  onQuickSlotMove={handleQuickSlotMove}
                  onMountSlot={onMountSlot}
                />
              </div>
            ) : (
              <RackFaceCanvas
                face={selectedView}
                totalU={totalU}
                uSlots={uSlots}
                assets={assets}
                filteredAssetIds={filteredAssetIds}
                quickShiftAsset={quickShiftAsset}
                isEditMode={isEditMode}
                isShifting={isShifting}
                onSelectAsset={onSelectAsset}
                onQuickShiftToggle={(a) => setQuickShiftAsset(quickShiftAsset?.id === a.id ? null : a)}
                onOpenShiftModal={onOpenShiftModal}
                onQuickSlotMove={handleQuickSlotMove}
                onMountSlot={onMountSlot}
              />
            )}
          </div>

          <RackZeroUCanvas
            side="right"
            assets={assets}
            isEditMode={isEditMode}
            onSelectAsset={onSelectAsset}
            onMountZeroU={(side) => onMountZeroU && onMountZeroU(side)}
          />
        </div>
      </div>
    </div>
  );
};
