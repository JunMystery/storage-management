import { ComboBoxOption } from '../common/ComboBox';

export const CATEGORY_OPTIONS: ComboBoxOption[] = [
  { value: 'Transceivers', label: 'Transceivers & SFPs' },
  { value: 'Fiber Optics', label: 'Fiber Optics (LC/SC/MPO)' },
  { value: 'Copper Cables', label: 'Copper Cables (Cat6A/Bulk/DAC)' },
  { value: 'Storage Drives', label: 'Storage Drives & Spares' },
  { value: 'Hardware Mounting', label: 'Mounting & Screws' },
  { value: 'Power & PDU', label: 'Power & C13/C14' },
  { value: 'Consumables', label: 'General Consumables & Velcro' },
];

export const UOM_OPTIONS: ComboBoxOption[] = [
  { value: 'pcs', label: 'pcs (Discrete Units)' },
  { value: 'm', label: 'm (Meters - Continuous)' },
  { value: 'ft', label: 'ft (Feet - Continuous)' },
  { value: 'roll', label: 'roll (Rolls / Tape)' },
  { value: 'box', label: 'box (Boxes)' },
  { value: 'pack', label: 'pack (Packs / Bundles)' },
  { value: 'g', label: 'g (Grams)' },
  { value: 'kg', label: 'kg (Kilograms)' },
  { value: 'ml', label: 'ml (Milliliters)' },
  { value: 'L', label: 'L (Liters)' },
];

export const PACKAGE_UNIT_OPTIONS: ComboBoxOption[] = [
  { value: 'none', label: 'None (Direct Unit Tracking)' },
  { value: 'spool', label: 'spool (Spools / Reels)' },
  { value: 'box', label: 'box (Pull Boxes)' },
  { value: 'roll', label: 'roll (Tape / Velcro Rolls)' },
  { value: 'reel', label: 'reel (Drum / Drum Reels)' },
];
