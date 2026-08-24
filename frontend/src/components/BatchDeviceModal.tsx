import React, { useState } from 'react';
import { Table, FileSpreadsheet, Plus, Upload, Check, AlertCircle, X, Sparkles } from 'lucide-react';
import { Location } from '../types';
import { api } from '../lib/api';
import { BatchDeviceTable, BatchDeviceRow } from './BatchDeviceTable';

interface BatchDeviceModalProps {
  locationsList: Location[];
  onClose: () => void;
  onSuccess: () => void;
}

export const BatchDeviceModal: React.FC<BatchDeviceModalProps> = ({
  locationsList,
  onClose,
  onSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'table' | 'csv'>('table');
  const [csvText, setCsvText] = useState('');
  const [rows, setRows] = useState<BatchDeviceRow[]>([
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
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addRow = () => {
    const newIdx = rows.length + 1;
    setRows([
      ...rows,
      {
        id: Math.random().toString(),
        asset_tag: `ASSET-${newIdx.toString().padStart(3, '0')}`,
        serial_number: '',
        manufacturer: 'Dell',
        model_name: 'PowerEdge R650',
        device_type: 'server',
        form_factor_u: 1,
        primary_ip: '',
        location_id: '',
      },
    ]);
  };

  const removeRow = (id: string) => {
    setRows(rows.filter((r) => r.id !== id));
  };

  const updateRow = (id: string, field: keyof BatchDeviceRow, val: any) => {
    setRows(rows.map((r) => (r.id === id ? { ...r, [field]: val } : r)));
  };

  const fillSampleData = () => {
    const samples: BatchDeviceRow[] = [
      { id: '1', asset_tag: 'SRV-WEB-01', serial_number: 'SN-DEL-001', manufacturer: 'Dell', model_name: 'PowerEdge R750', device_type: 'server', form_factor_u: 2, primary_ip: '192.168.1.10', location_id: '' },
      { id: '2', asset_tag: 'SRV-DB-01', serial_number: 'SN-DEL-002', manufacturer: 'Dell', model_name: 'PowerEdge R750', device_type: 'server', form_factor_u: 2, primary_ip: '192.168.1.11', location_id: '' },
      { id: '3', asset_tag: 'SW-LEAF-01', serial_number: 'SN-CSC-101', manufacturer: 'Cisco', model_name: 'Nexus 93180', device_type: 'switch', form_factor_u: 1, primary_ip: '192.168.1.2', location_id: '' },
      { id: '4', asset_tag: 'FW-EDGE-01', serial_number: 'SN-PAN-201', manufacturer: 'Palo Alto', model_name: 'PA-3220', device_type: 'firewall', form_factor_u: 2, primary_ip: '192.168.1.1', location_id: '' },
    ];
    setRows(samples);
  };

  const handleParseCsv = () => {
    if (!csvText.trim()) return;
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

    if (parsed.length > 0) {
      setRows(parsed);
      setActiveTab('table');
      setError(null);
    } else {
      setError('Could not parse any valid device rows from CSV text.');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setCsvText(text);
    };
    reader.readAsText(file);
  };

  const handleBatchSubmit = async () => {
    if (rows.length === 0) {
      setError('No device rows to import.');
      return;
    }

    const invalid = rows.find((r) => !r.asset_tag.trim() || !r.serial_number.trim());
    if (invalid) {
      setError('Every row must have an Asset Tag and Serial Number.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload = rows.map((r) => ({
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

    try {
      await api.bulkCreateAssets(payload as any);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Batch import failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col p-6 space-y-4 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100">Batch Device Information Importer</h3>
              <p className="text-xs text-slate-400">Input multiple devices via interactive spreadsheet table or raw CSV import.</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Controls & Helpers */}
        <div className="flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
          <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
            <button
              onClick={() => setActiveTab('table')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'table' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Table className="w-3.5 h-3.5" /> Interactive Spreadsheet ({rows.length})
            </button>
            <button
              onClick={() => setActiveTab('csv')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'csv' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Upload className="w-3.5 h-3.5" /> Paste / Upload CSV
            </button>
          </div>

          {activeTab === 'table' && (
            <div className="flex items-center gap-2">
              <button
                onClick={fillSampleData}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Fill Samples
              </button>
              <button
                onClick={addRow}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add Row
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl flex items-center gap-2 flex-shrink-0">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto min-h-[300px]">
          {activeTab === 'table' ? (
            <BatchDeviceTable
              rows={rows}
              locationsList={locationsList}
              onUpdateRow={updateRow}
              onRemoveRow={removeRow}
            />
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-400">CSV Content (Comma-separated values)</label>
                <label className="flex items-center gap-1.5 text-xs text-emerald-400 cursor-pointer hover:underline">
                  <Upload className="w-3.5 h-3.5" /> Upload .csv file
                  <input type="file" accept=".csv,text/csv" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
              <textarea
                rows={10}
                placeholder={`asset_tag, serial_number, manufacturer, model_name, device_type, form_factor_u, primary_ip\nSRV-001, SN-DELL-01, Dell, PowerEdge R750, server, 2, 10.0.1.15\nSW-001, SN-CSCO-01, Cisco, Catalyst 9300, switch, 1, 10.0.1.2`}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 font-mono text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={handleParseCsv}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition"
              >
                Parse & Preview in Spreadsheet
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800 flex-shrink-0">
          <span className="text-xs text-slate-400 font-medium">
            Ready to import <strong className="text-slate-100">{rows.length}</strong> device(s)
          </span>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              onClick={handleBatchSubmit}
              disabled={submitting || rows.length === 0}
              className="flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-900/20 transition"
            >
              <Check className="w-4 h-4" />
              {submitting ? 'Importing Devices...' : `Import ${rows.length} Device(s)`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
