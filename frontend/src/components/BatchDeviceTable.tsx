import React from 'react';
import { Trash2 } from 'lucide-react';
import { Location } from '../types';
import { ComboBox, ComboBoxOption } from './common/ComboBox';
import { useI18n } from '../i18n/useI18n';

export interface BatchDeviceRow {
  id: string;
  asset_tag: string;
  serial_number: string;
  manufacturer: string;
  model_name: string;
  device_type: string;
  form_factor_u: number;
  primary_ip: string;
  location_id: string;
}

interface BatchDeviceTableProps {
  rows: BatchDeviceRow[];
  locationsList: Location[];
  onUpdateRow: (id: string, field: keyof BatchDeviceRow, val: any) => void;
  onRemoveRow: (id: string) => void;
}

export const BatchDeviceTable: React.FC<BatchDeviceTableProps> = ({
  rows,
  locationsList,
  onUpdateRow,
  onRemoveRow,
}) => {
  const { t } = useI18n();

  const batchDeviceTypeOptions: ComboBoxOption[] = [
    { value: 'server', label: t('assets.server') },
    { value: 'switch', label: t('assets.switch') },
    { value: 'router', label: t('assets.router') },
    { value: 'storage', label: t('assets.storage') },
    { value: 'firewall', label: t('assets.firewall') },
    { value: 'pdu', label: t('assets.pdu') },
  ];

  const batchLocationOptions: ComboBoxOption[] = [
    { value: '', label: t('locations.unassigned') },
    ...locationsList.map((l) => ({
      value: l.id,
      label: `${l.name} (${l.location_type})`,
      sublabel: l.name_path || undefined,
    })),
  ];

  return (
    <div className="table-container">
      <table className="w-full text-left text-xs text-slate-300">
        <thead className="table-head-row sticky top-0">
          <tr>
            <th className="table-head-cell">{t('assets.tag')} *</th>
            <th className="table-head-cell">{t('assets.serialNumber')} *</th>
            <th className="table-head-cell">{t('assets.manufacturer')}</th>
            <th className="table-head-cell">{t('assets.model')}</th>
            <th className="table-head-cell w-32">{t('assets.deviceType')}</th>
            <th className="table-head-cell w-16">U</th>
            <th className="table-head-cell">{t('assets.primaryIp')}</th>
            <th className="table-head-cell w-48">{t('assets.location')}</th>
            <th className="table-head-cell text-center w-10"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60">
          {rows.map((row) => (
            <tr key={row.id} className="hover:bg-slate-800/30">
              <td className="p-2">
                <input
                  type="text"
                  value={row.asset_tag}
                  onChange={(e) => onUpdateRow(row.id, 'asset_tag', e.target.value)}
                  className="w-full bg-slate-800/80 border border-slate-700 rounded-lg px-2 py-1 font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </td>
              <td className="p-2">
                <input
                  type="text"
                  value={row.serial_number}
                  onChange={(e) => onUpdateRow(row.id, 'serial_number', e.target.value)}
                  placeholder="SN-XXXX"
                  className="w-full bg-slate-800/80 border border-slate-700 rounded-lg px-2 py-1 font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </td>
              <td className="p-2">
                <input
                  type="text"
                  value={row.manufacturer}
                  onChange={(e) => onUpdateRow(row.id, 'manufacturer', e.target.value)}
                  className="w-full bg-slate-800/80 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </td>
              <td className="p-2">
                <input
                  type="text"
                  value={row.model_name}
                  onChange={(e) => onUpdateRow(row.id, 'model_name', e.target.value)}
                  className="w-full bg-slate-800/80 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </td>
              <td className="p-2">
                <ComboBox
                  options={batchDeviceTypeOptions}
                  value={row.device_type}
                  onChange={(val) => onUpdateRow(row.id, 'device_type', val)}
                  size="sm"
                  placeholder={t('assets.deviceType')}
                />
              </td>
              <td className="p-2">
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={row.form_factor_u}
                  onChange={(e) => onUpdateRow(row.id, 'form_factor_u', Number(e.target.value))}
                  className="w-14 bg-slate-800/80 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 text-center focus:outline-none focus:border-emerald-500"
                />
              </td>
              <td className="p-2">
                <input
                  type="text"
                  placeholder="10.0.0.X"
                  value={row.primary_ip}
                  onChange={(e) => onUpdateRow(row.id, 'primary_ip', e.target.value)}
                  className="w-full bg-slate-800/80 border border-slate-700 rounded-lg px-2 py-1 font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </td>
              <td className="p-2">
                <ComboBox
                  options={batchLocationOptions}
                  value={row.location_id}
                  onChange={(val) => onUpdateRow(row.id, 'location_id', val)}
                  size="sm"
                  placeholder={t('locations.unassigned')}
                  searchPlaceholder={t('locations.searchLocations')}
                />
              </td>
              <td className="p-2 text-center">
                <button
                  onClick={() => onRemoveRow(row.id)}
                  className="p-1 text-slate-500 hover:text-rose-400 transition"
                  title={t('common.delete')}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
