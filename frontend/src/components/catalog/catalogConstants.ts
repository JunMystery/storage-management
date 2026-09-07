import { ComboBoxOption } from '../common/ComboBox';

export const CONSUMABLE_CATEGORIES: ComboBoxOption[] = [
  { value: 'Transceivers', label: 'Transceivers & SFPs' },
  { value: 'Patch Cables', label: 'Patch Cables & Fiber' },
  { value: 'Storage Drives', label: 'Storage Drives & Spares' },
  { value: 'Hardware Mounting', label: 'Mounting & Screws' },
  { value: 'Power & PDU', label: 'Power & C13/C14' },
  { value: 'Consumables', label: 'General Consumables & Velcro' },
];

export const ASSET_CATEGORIES: ComboBoxOption[] = [
  { value: 'Servers', label: 'Compute Servers & Nodes' },
  { value: 'Networking', label: 'Switches, Routers & Firewalls' },
  { value: 'Storage Arrays', label: 'SAN, NAS & JBOD Enclosures' },
  { value: 'Infrastructure', label: 'Rack PDUs, UPS & Power Units' },
  { value: 'Patch Panels', label: 'Modular Patch Panels' },
];

export const DEVICE_TYPE_OPTIONS: ComboBoxOption[] = [
  { value: 'server', label: 'Compute Server' },
  { value: 'switch', label: 'Network Switch' },
  { value: 'router', label: 'Edge / Core Router' },
  { value: 'storage_array', label: 'Storage Array / JBOD' },
  { value: 'pdu', label: 'Rack PDU' },
  { value: 'ups', label: 'UPS Battery Unit' },
  { value: 'patch_panel', label: 'Patch Panel' },
  { value: 'other', label: 'Other Appliance' },
];

export const UOM_OPTIONS: ComboBoxOption[] = [
  { value: 'pcs', label: 'Pieces (pcs)' },
  { value: 'box', label: 'Box (box)' },
  { value: 'spool', label: 'Spool / Roll (spool)' },
  { value: 'pack', label: 'Pack (pack)' },
  { value: 'm', label: 'Meters (m)' },
];
