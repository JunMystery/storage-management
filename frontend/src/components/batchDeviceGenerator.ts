import { BatchDeviceRow } from './BatchDeviceTable';
import { Asset } from '../types';

export const getInitialBatchRows = (): BatchDeviceRow[] => [
  {
    id: '1',
    asset_tag: 'SRV-101',
    serial_number: 'SN-DELL-9001',
    manufacturer: 'Dell',
    model_name: 'PowerEdge R750',
    device_type: 'server',
    form_factor_u: 2,
    primary_ip: '10.0.1.10',
    location_id: '',
  },
  {
    id: '2',
    asset_tag: 'SW-CORE-01',
    serial_number: 'SN-CSCO-5002',
    manufacturer: 'Cisco',
    model_name: 'Catalyst 9300',
    device_type: 'switch',
    form_factor_u: 1,
    primary_ip: '10.0.1.2',
    location_id: '',
  },
];

export const getSampleBatchRows = (): BatchDeviceRow[] => [
  { id: '1', asset_tag: 'SRV-WEB-01', serial_number: 'SN-DEL-001', manufacturer: 'Dell', model_name: 'PowerEdge R750', device_type: 'server', form_factor_u: 2, primary_ip: '192.168.1.10', location_id: '' },
  { id: '2', asset_tag: 'SRV-DB-01', serial_number: 'SN-DEL-002', manufacturer: 'Dell', model_name: 'PowerEdge R750', device_type: 'server', form_factor_u: 2, primary_ip: '192.168.1.11', location_id: '' },
  { id: '3', asset_tag: 'SW-LEAF-01', serial_number: 'SN-CSC-101', manufacturer: 'Cisco', model_name: 'Nexus 93180', device_type: 'switch', form_factor_u: 1, primary_ip: '192.168.1.2', location_id: '' },
  { id: '4', asset_tag: 'FW-EDGE-01', serial_number: 'SN-PAN-201', manufacturer: 'Palo Alto', model_name: 'PA-3220', device_type: 'firewall', form_factor_u: 2, primary_ip: '192.168.1.1', location_id: '' },
];

export const parseCsvToBatchRows = (csvText: string): BatchDeviceRow[] => {
  if (!csvText.trim()) return [];
  const lines = csvText.trim().split('\n');
  const parsed: BatchDeviceRow[] = [];

  lines.forEach((line, idx) => {
    if (idx === 0 && (line.toLowerCase().includes('tag') || line.toLowerCase().includes('asset_tag'))) {
      return;
    }
    const parts = line.split(',').map((p) => p.trim().replace(/^["']|["']$/g, ''));
    if (parts.length >= 4) {
      parsed.push({
        id: Math.random().toString(),
        asset_tag: parts[0] || `ASSET-${idx}`,
        serial_number: parts[1] || `SN-${idx}`,
        manufacturer: parts[2] || 'Generic',
        model_name: parts[3] || 'Model',
        device_type: parts[4] || 'server',
        form_factor_u: Number(parts[5]) || 1,
        primary_ip: parts[6] || '',
        location_id: parts[7] || '',
      });
    }
  });

  return parsed;
};

export const buildBatchPayload = (rows: BatchDeviceRow[]): Partial<Asset>[] => {
  return rows.map((r) => ({
    asset_tag: r.asset_tag.trim(),
    serial_number: r.serial_number.trim(),
    manufacturer: r.manufacturer.trim(),
    model_name: r.model_name.trim(),
    device_type: r.device_type,
    form_factor_u: Number(r.form_factor_u) || 1,
    primary_ip: r.primary_ip.trim() || undefined,
    location_id: r.location_id || undefined,
    status: 'in_stock' as any,
    condition: 'good',
  }));
};
