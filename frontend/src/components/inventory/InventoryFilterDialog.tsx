import React from 'react';
import { FilterDialog } from '../common/FilterDialog';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';

export interface InventoryFilterState {
  category: string;
  stockLevel: string;
  unitOfMeasure: string;
  serialization: string;
}

export const DEFAULT_INVENTORY_FILTERS: InventoryFilterState = {
  category: 'all',
  stockLevel: 'all',
  unitOfMeasure: 'all',
  serialization: 'all',
};

interface InventoryFilterDialogProps {
  isOpen: boolean;
  onClose: () => void;
  filters: InventoryFilterState;
  onUpdateFilter: (key: keyof InventoryFilterState, val: string) => void;
  onResetFilters: () => void;
}

const CATEGORY_OPTIONS: ComboBoxOption[] = [
  { value: 'all', label: 'All Categories' },
  { value: 'Transceivers', label: 'Transceivers & SFPs' },
  { value: 'Fiber Optics', label: 'Fiber Optics (LC/SC/MPO)' },
  { value: 'Copper Cables', label: 'Copper Cables (Cat6A/DAC)' },
  { value: 'Storage Drives', label: 'Storage Drives & Spares' },
  { value: 'Hardware Mounting', label: 'Mounting & Screws' },
  { value: 'Power & PDU', label: 'Power & C13/C14' },
  { value: 'Consumables', label: 'General Consumables' },
];

const STOCK_LEVEL_OPTIONS: ComboBoxOption[] = [
  { value: 'all', label: 'All Stock Levels' },
  { value: 'low_stock', label: '⚠️ Low Stock Alerts' },
  { value: 'out_of_stock', label: '⛔ Out of Stock (0 Balance)' },
  { value: 'in_stock', label: '🟢 Optimal Stock (> Min Alert)' },
];

const UOM_OPTIONS: ComboBoxOption[] = [
  { value: 'all', label: 'All Units of Measure' },
  { value: 'pcs', label: 'pcs (Units)' },
  { value: 'meters', label: 'meters' },
  { value: 'rolls', label: 'rolls' },
  { value: 'boxes', label: 'boxes' },
  { value: 'packs', label: 'packs' },
];

const SERIALIZATION_OPTIONS: ComboBoxOption[] = [
  { value: 'all', label: 'All Inventory Types' },
  { value: 'serialized', label: 'Serialized Devices' },
  { value: 'bulk', label: 'Bulk / Consumable Stock' },
];

export function countActiveInventoryFilters(filters: InventoryFilterState): number {
  let count = 0;
  if (filters.category !== 'all') count++;
  if (filters.stockLevel !== 'all') count++;
  if (filters.unitOfMeasure !== 'all') count++;
  if (filters.serialization !== 'all') count++;
  return count;
}

export const InventoryFilterDialog: React.FC<InventoryFilterDialogProps> = ({
  isOpen,
  onClose,
  filters,
  onUpdateFilter,
  onResetFilters,
}) => {
  const activeCount = countActiveInventoryFilters(filters);

  return (
    <FilterDialog
      isOpen={isOpen}
      title="Filter Consumables & Stock"
      activeCount={activeCount}
      onClose={onClose}
      onReset={onResetFilters}
    >
      <div className="space-y-3.5">
        <div>
          <label className="block text-slate-400 font-semibold mb-1 uppercase tracking-wider text-[10px]">
            Stock Level Status
          </label>
          <ComboBox
            options={STOCK_LEVEL_OPTIONS}
            value={filters.stockLevel}
            onChange={(val) => onUpdateFilter('stockLevel', val)}
            placeholder="Select Stock Status"
          />
        </div>

        <div>
          <label className="block text-slate-400 font-semibold mb-1 uppercase tracking-wider text-[10px]">
            Catalog Category
          </label>
          <ComboBox
            options={CATEGORY_OPTIONS}
            value={filters.category}
            onChange={(val) => onUpdateFilter('category', val)}
            placeholder="Select Category"
            searchPlaceholder="Search category..."
          />
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="block text-slate-400 font-semibold mb-1 uppercase tracking-wider text-[10px]">
              Unit of Measure
            </label>
            <ComboBox
              options={UOM_OPTIONS}
              value={filters.unitOfMeasure}
              onChange={(val) => onUpdateFilter('unitOfMeasure', val)}
              placeholder="All UOM"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1 uppercase tracking-wider text-[10px]">
              Tracking Type
            </label>
            <ComboBox
              options={SERIALIZATION_OPTIONS}
              value={filters.serialization}
              onChange={(val) => onUpdateFilter('serialization', val)}
              placeholder="All Types"
            />
          </div>
        </div>
      </div>
    </FilterDialog>
  );
};
