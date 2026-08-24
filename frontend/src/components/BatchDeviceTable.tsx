import React from 'react';
import { Trash2 } from 'lucide-react';
import { Location } from '../types';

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
  return (
    <div className="overflow-x-auto border border-slate-800 rounded-xl">
      <table className="w-full text-left text-xs text-slate-300">
        <thead className="bg-slate-800/80 text-slate-400 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-800 sticky top-0">
          <tr>
            <th className="py-2.5 px-3">Asset Tag *</th>
            <th className="py-2.5 px-3">Serial Number *</th>
            <th className="py-2.5 px-3">Make</th>
            <th className="py-2.5 px-3">Model</th>
            <th className="py-2.5 px-3">Type</th>
            <th className="py-2.5 px-3 w-16">U</th>
            <th className="py-2.5 px-3">Primary IP</th>
            <th className="py-2.5 px-3">Location</th>
            <th className="py-2.5 px-2 text-center w-10"></th>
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
                <select
                  value={row.device_type}
                  onChange={(e) => onUpdateRow(row.id, 'device_type', e.target.value)}
                  className="w-full bg-slate-800/80 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 focus:outline-none focus:border-emerald-500"
                >
                  <option value="server">Server</option>
                  <option value="switch">Switch</option>
                  <option value="router">Router</option>
                  <option value="storage">Storage</option>
                  <option value="firewall">Firewall</option>
                  <option value="pdu">PDU</option>
                </select>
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
                <select
                  value={row.location_id}
                  onChange={(e) => onUpdateRow(row.id, 'location_id', e.target.value)}
                  className="w-full bg-slate-800/80 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 focus:outline-none focus:border-emerald-500 text-[11px]"
                >
                  <option value="">(Unassigned)</option>
                  {locationsList.map((l) => (
                    <option key={l.id} value={l.id}>{l.name} ({l.location_type})</option>
                  ))}
                </select>
              </td>
              <td className="p-2 text-center">
                <button
                  onClick={() => onRemoveRow(row.id)}
                  className="p-1 text-slate-500 hover:text-rose-400 transition"
                  title="Delete Row"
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
