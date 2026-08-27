import React, { useState } from 'react';
import { Location } from '../types';
import { api } from '../lib/api';
import { Modal } from './common/Modal';
import { BatchDeviceTable, BatchDeviceRow } from './BatchDeviceTable';
import { BatchCsvInput } from './batch/BatchCsvInput';
import {
  getSampleBatchRows,
  parseCsvToBatchRows,
  buildBatchPayload,
} from './batchDeviceGenerator';
import {
  FileSpreadsheet,
  Plus,
  Upload,
  Sparkles,
  Check,
  AlertCircle,
  Table,
} from 'lucide-react';

interface BatchDeviceModalProps {
  locationsList: Location[];
  onClose: () => void;
  onSuccess: () => void;
}

const createEmptyBatchRow = (): BatchDeviceRow => ({
  id: Math.random().toString(),
  asset_tag: '',
  serial_number: '',
  manufacturer: '',
  model_name: '',
  device_type: 'server',
  form_factor_u: 1,
  primary_ip: '',
  location_id: '',
});

export const BatchDeviceModal: React.FC<BatchDeviceModalProps> = ({
  locationsList,
  onClose,
  onSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'table' | 'csv'>('table');
  const [rows, setRows] = useState<BatchDeviceRow[]>([createEmptyBatchRow()]);
  const [csvText, setCsvText] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const addRow = () => {
    setRows([...rows, createEmptyBatchRow()]);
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
        Ready to import <strong className="text-foreground">{rows.length}</strong> device(s)
      </span>
      <div className="flex gap-3">
        <button
          onClick={onClose}
          className="px-4 py-2 bg-surface-elevated hover:bg-surface text-foreground border border-border rounded-xl text-xs font-semibold transition"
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
      icon={<FileSpreadsheet className="w-5 h-5 text-emerald-400" />}
      maxWidth="5xl"
      footer={footerContent}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex bg-surface-elevated p-1 rounded-xl border border-border">
            <button
              onClick={() => setActiveTab('table')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'table' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-foreground'
              }`}
            >
              <Table className="w-3.5 h-3.5" /> Interactive Spreadsheet ({rows.length})
            </button>
            <button
              onClick={() => setActiveTab('csv')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'csv' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-foreground'
              }`}
            >
              <Upload className="w-3.5 h-3.5" /> Paste / Upload CSV
            </button>
          </div>

          {activeTab === 'table' && (
            <div className="flex items-center gap-2">
              <button
                onClick={fillSampleData}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-elevated hover:bg-surface text-foreground border border-border rounded-lg text-xs font-medium transition"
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
    </Modal>
  );
};
