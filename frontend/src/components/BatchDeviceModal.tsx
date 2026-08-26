import React, { useState } from 'react';
import { Table, FileSpreadsheet, Plus, Upload, Check, AlertCircle, Sparkles } from 'lucide-react';
import { Location } from '../types';
import { api } from '../lib/api';
import { Modal } from './common/Modal';
import { BatchDeviceTable, BatchDeviceRow } from './BatchDeviceTable';
import {
  getInitialBatchRows,
  getSampleBatchRows,
  parseCsvToBatchRows,
  buildBatchPayload,
} from './batchDeviceGenerator';
import { BatchCsvInput } from './batch/BatchCsvInput';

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
  const [rows, setRows] = useState<BatchDeviceRow[]>(getInitialBatchRows());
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

  const fillSampleData = () => setRows(getSampleBatchRows());

  const handleParseCsv = () => {
    const parsed = parseCsvToBatchRows(csvText);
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
      setCsvText((event.target?.result as string) || '');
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
    try {
      await api.bulkCreateAssets(buildBatchPayload(rows) as any);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Batch import failed');
    } finally {
      setSubmitting(false);
    }
  };

  const footerContent = (
    <div className="flex items-center justify-between">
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
  );

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Batch Device Information Importer"
      subtitle="Input multiple devices via interactive spreadsheet table or raw CSV import."
      icon={<FileSpreadsheet className="w-5 h-5" />}
      maxWidth="5xl"
      footer={footerContent}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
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
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
          </div>
        )}

        <div className="overflow-y-auto max-h-[55vh]">
          {activeTab === 'table' ? (
            <BatchDeviceTable
              rows={rows}
              locationsList={locationsList}
              onUpdateRow={updateRow}
              onRemoveRow={removeRow}
            />
          ) : (
            <BatchCsvInput
              csvText={csvText}
              onCsvTextChange={setCsvText}
              onFileUpload={handleFileUpload}
              onParseCsv={handleParseCsv}
            />
          )}
        </div>
      </div>
    </Modal>
  );
};
