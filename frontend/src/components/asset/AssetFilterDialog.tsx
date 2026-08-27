import React from 'react';
import { Location } from '../../types';
import { FilterDialog } from '../common/FilterDialog';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';

export interface AssetFilterState {
  deviceType: string;
  status: string;
  locationId: string;
  formFactorU: string;
  manufacturer: string;
}

export const DEFAULT_ASSET_FILTERS: AssetFilterState = {
  deviceType: 'all',
  status: 'all',
  locationId: '',
  formFactorU: 'all',
  manufacturer: '',
};

interface AssetFilterDialogProps {
  isOpen: boolean;
  onClose: () => void;
  filters: AssetFilterState;
  onUpdateFilter: (key: keyof AssetFilterState, val: string) => void;
  onResetFilters: () => void;
  locationsList: Location[];
}

const DEVICE_TYPE_OPTIONS: ComboBoxOption[] = [
  { value: 'all', label: 'All Device Types' },
  { value: 'server', label: 'Server' },
  { value: 'switch', label: 'Switch' },
  { value: 'router', label: 'Router' },
  { value: 'storage', label: 'Storage' },
  { value: 'firewall', label: 'Firewall' },
  { value: 'pdu', label: 'PDU' },
];

const STATUS_OPTIONS: ComboBoxOption[] = [
  { value: 'all', label: 'All Lifecycle Statuses' },
  { value: 'available', label: 'Available / In Stock' },
  { value: 'deployed', label: 'Deployed (Mounted)' },
  { value: 'on_maintenance', label: 'On Maintenance / In Repair' },
  { value: 'broken', label: 'Broken / Faulty' },
  { value: 'reserved', label: 'Reserved' },
  { value: 'disposed', label: 'Disposed / Decommissioned' },
];

const U_OPTIONS: ComboBoxOption[] = [
  { value: 'all', label: 'Any U-Height' },
  { value: '1', label: '1U' },
  { value: '2', label: '2U' },
  { value: '3', label: '3U' },
  { value: '4', label: '4U' },
  { value: '8', label: '8U+' },
];

export function countActiveAssetFilters(filters: AssetFilterState): number {
  let count = 0;
  if (filters.deviceType !== 'all') count++;
  if (filters.status !== 'all') count++;
  if (filters.locationId !== '') count++;
  if (filters.formFactorU !== 'all') count++;
  if (filters.manufacturer.trim() !== '') count++;
  return count;
}

export const AssetFilterDialog: React.FC<AssetFilterDialogProps> = ({
  isOpen,
  onClose,
  filters,
  onUpdateFilter,
  onResetFilters,
  locationsList,
}) => {
  const activeCount = countActiveAssetFilters(filters);

  const locationOptions: ComboBoxOption[] = [
    { value: '', label: 'All Locations & Racks' },
    ...locationsList.map((loc) => ({
      value: loc.id,
      label: `${loc.name_path || loc.name} (${loc.location_type})`,
      sublabel: loc.code ? `Code: ${loc.code}` : undefined,
    })),
  ];

  return (
    <FilterDialog
      isOpen={isOpen}
      title="Filter Hardware Assets"
      activeCount={activeCount}
      onClose={onClose}
      onReset={onResetFilters}
    >
      <div className="grid grid-cols-2 gap-3.5">
        <div>
          <label className="block text-slate-400 font-semibold mb-1 uppercase tracking-wider text-[10px]">
            Device Type
          </label>
          <ComboBox
            options={DEVICE_TYPE_OPTIONS}
            value={filters.deviceType}
            onChange={(val) => onUpdateFilter('deviceType', val)}
            placeholder="Select Type"
          />
        </div>

        <div>
          <label className="block text-slate-400 font-semibold mb-1 uppercase tracking-wider text-[10px]">
            Status
          </label>
          <ComboBox
            options={STATUS_OPTIONS}
            value={filters.status}
            onChange={(val) => onUpdateFilter('status', val)}
            placeholder="Select Status"
          />
        </div>
      </div>

      <div>
        <label className="block text-slate-400 font-semibold mb-1 uppercase tracking-wider text-[10px]">
          Target Location / Rack
        </label>
        <ComboBox
          options={locationOptions}
          value={filters.locationId}
          onChange={(val) => onUpdateFilter('locationId', val)}
          placeholder="All Locations & Racks"
          searchPlaceholder="Search facility or rack..."
        />
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        <div>
          <label className="block text-slate-400 font-semibold mb-1 uppercase tracking-wider text-[10px]">
            Form Factor (U)
          </label>
          <ComboBox
            options={U_OPTIONS}
            value={filters.formFactorU}
            onChange={(val) => onUpdateFilter('formFactorU', val)}
            placeholder="Any U-Height"
          />
        </div>

        <div>
          <label className="block text-slate-400 font-semibold mb-1 uppercase tracking-wider text-[10px]">
            Manufacturer / Make
          </label>
          <input
            type="text"
            placeholder="e.g. Dell, Cisco, Supermicro"
            value={filters.manufacturer}
            onChange={(e) => onUpdateFilter('manufacturer', e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-xs"
          />
        </div>
      </div>
    </FilterDialog>
  );
};
