import React from 'react';
import { Location, Asset, Department } from '../types';
import { RackElevation } from '../components/RackElevation';
import { LocationAssetsTable } from '../components/LocationAssetsTable';
import { LocationLandingOverview } from '../components/location/LocationLandingOverview';
import { RoomAisleMatrix } from '../components/location/RoomAisleMatrix';
import { DepartmentOverviewPanel } from '../components/location/DepartmentOverviewPanel';

interface LocationTreePanelProps {
  selectedLocation: Location | null;
  selectedDepartment?: Department | null;
  locations: Location[];
  allAssets: Asset[];
  rackAssets: Asset[];
  childLocations: Location[];
  canManage?: boolean;
  canOperate?: boolean;
  isAdmin?: boolean;
  onSelectLocation: (loc: Location | null) => void;
  onSelectAsset: (asset: Asset | null) => void;
  onMountSlot: (u: number, asset?: Asset, rackOverride?: Location) => void;
  onMountZeroU: (side: 'left' | 'right') => void;
  onOpenShiftModal: (asset: Asset) => void;
  onOpenRelocate: (asset?: Asset) => void;
  onOpenAddModal: (parentId?: string, targetDeptId?: string) => void;
  onOpenEditModal: (e: React.MouseEvent | null, loc: Location) => void;
  onDeleteLocation: (e: React.MouseEvent | null, loc: Location) => void;
  loadRackElevation: (rackId: string) => void;
  loadData: () => void;
}

export const LocationTreePanel: React.FC<LocationTreePanelProps> = ({
  selectedLocation,
  selectedDepartment,
  locations,
  allAssets,
  rackAssets,
  childLocations,
  canManage,
  canOperate,
  isAdmin,
  onSelectLocation,
  onSelectAsset,
  onMountSlot,
  onMountZeroU,
  onOpenShiftModal,
  onOpenRelocate,
  onOpenAddModal,
  onOpenEditModal,
  onDeleteLocation,
  loadRackElevation,
  loadData,
}) => {
  return (
    <div className="lg:col-span-2 h-full flex flex-col min-w-0">
      {selectedDepartment && !selectedLocation ? (
        <DepartmentOverviewPanel
          department={selectedDepartment}
          locations={locations}
          assets={allAssets}
          canManage={canManage}
          onSelectLocation={(loc) => onSelectLocation(loc)}
          onOpenAddSite={() => onOpenAddModal(undefined, selectedDepartment.id)}
        />
      ) : selectedLocation?.location_type === 'rack' ? (
        <RackElevation
          rack={selectedLocation}
          assets={rackAssets}
          onSelectAsset={onSelectAsset}
          onMountSlot={canOperate ? (u) => onMountSlot(u) : undefined}
          onMountZeroU={canOperate ? onMountZeroU : undefined}
          onOpenShiftModal={canOperate ? (asset) => onOpenShiftModal(asset) : undefined}
          onRefresh={() => {
            if (selectedLocation?.id) loadRackElevation(selectedLocation.id);
            loadData();
          }}
        />
      ) : selectedLocation?.location_type === 'room' ? (
        <RoomAisleMatrix
          room={selectedLocation}
          racks={locations.filter(
            (l) =>
              l.location_type === 'rack' &&
              (l.parent_id === selectedLocation.id || l.id_path?.includes(selectedLocation.id))
          )}
          allAssets={allAssets}
          onSelectRack={(rack) => onSelectLocation(rack)}
          onOpenAddRack={canManage ? (roomId) => onOpenAddModal(roomId) : undefined}
        />
      ) : selectedLocation ? (
        <LocationAssetsTable
          location={selectedLocation}
          childLocations={childLocations}
          allLocations={locations}
          allAssets={allAssets}
          onSelectLocation={(loc) => onSelectLocation(loc)}
          onSelectAsset={(asset) => onSelectAsset(asset)}
          onOpenRelocate={canOperate ? (asset) => onOpenRelocate(asset) : undefined}
          onOpenMount={canOperate ? (asset, rack) => onMountSlot(1, asset, rack) : undefined}
          onEditLocation={canManage ? () => onOpenEditModal(null, selectedLocation) : undefined}
          onDeleteLocation={isAdmin ? () => onDeleteLocation(null, selectedLocation) : undefined}
          onRefresh={loadData}
        />
      ) : (
        <LocationLandingOverview
          locations={locations}
          allAssets={allAssets}
          onSelectLocation={(loc) => onSelectLocation(loc)}
          onSelectAsset={(asset) => onSelectAsset(asset)}
          onOpenAddModal={canManage ? onOpenAddModal : undefined}
          onOpenMount={canOperate ? (asset, rack) => onMountSlot(1, asset, rack) : undefined}
          onOpenRelocate={canOperate ? (asset) => onOpenRelocate(asset) : undefined}
        />
      )}
    </div>
  );
};
