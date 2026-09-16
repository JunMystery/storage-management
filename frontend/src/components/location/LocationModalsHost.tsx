import React from 'react';
import { Location, Asset } from '../../types';
import { LocationModal } from '../LocationModal';
import { MountAssetModal } from '../MountAssetModal';
import { RelocateAssetModal } from '../RelocateAssetModal';
import { RackShiftModal } from './RackShiftModal';

interface LocationModalsHostProps {
  showLocationModal: boolean;
  editingLocation: Location | null;
  locations: Location[];
  defaultParentId: string;
  onCloseLocationModal: () => void;
  onLocationSuccess: () => void;

  showMountModal: boolean;
  mountAssetTarget: Asset | null;
  selectedLocation: Location | null;
  mountSlot: number;
  mountFace?: 'front' | 'rear' | 'both' | 'zero_u_left' | 'zero_u_right';
  mountMode?: 'mount' | 'reserve';
  onCloseMountModal: () => void;
  onMountSuccess: () => void;

  showRelocateModal: boolean;
  relocateAssetTarget: Asset | null;
  onCloseRelocateModal: () => void;
  onRelocateSuccess: () => void;

  showShiftModal?: boolean;
  shiftAssetTarget?: Asset | null;
  rackAssets?: Asset[];
  onCloseShiftModal?: () => void;
  onShiftSuccess?: () => void;
}

export const LocationModalsHost: React.FC<LocationModalsHostProps> = ({
  showLocationModal,
  editingLocation,
  locations,
  defaultParentId,
  onCloseLocationModal,
  onLocationSuccess,

  showMountModal,
  mountAssetTarget,
  selectedLocation,
  mountSlot,
  mountFace,
  mountMode,
  onCloseMountModal,
  onMountSuccess,

  showRelocateModal,
  relocateAssetTarget,
  onCloseRelocateModal,
  onRelocateSuccess,

  showShiftModal,
  shiftAssetTarget,
  rackAssets,
  onCloseShiftModal,
  onShiftSuccess,
}) => {
  return (
    <>
      {showLocationModal && (
        <LocationModal
          initialLocation={editingLocation}
          locationsList={locations}
          defaultParentId={defaultParentId}
          onClose={onCloseLocationModal}
          onSuccess={onLocationSuccess}
        />
      )}

      {showMountModal && (
        <MountAssetModal
          initialAsset={mountAssetTarget}
          targetRack={selectedLocation?.location_type === 'rack' ? selectedLocation : null}
          initialUSlot={mountSlot}
          initialFace={mountFace}
          initialMode={mountMode}
          locationsList={locations}
          onClose={onCloseMountModal}
          onSuccess={onMountSuccess}
        />
      )}

      {showRelocateModal && (
        <RelocateAssetModal
          initialAsset={relocateAssetTarget}
          targetLocation={selectedLocation}
          locationsList={locations}
          onClose={onCloseRelocateModal}
          onSuccess={onRelocateSuccess}
        />
      )}

      {showShiftModal && shiftAssetTarget && selectedLocation && (
        <RackShiftModal
          asset={shiftAssetTarget}
          rack={selectedLocation}
          rackAssets={rackAssets || []}
          onClose={onCloseShiftModal || (() => {})}
          onSuccess={onShiftSuccess || (() => {})}
        />
      )}
    </>
  );
};

