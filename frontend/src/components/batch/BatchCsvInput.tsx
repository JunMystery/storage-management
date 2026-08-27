import React from 'react';
import { Upload } from 'lucide-react';

interface BatchCsvInputProps {
  csvText: string;
  onCsvTextChange: (v: string) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onParseCsv: () => void;
}

export const BatchCsvInput: React.FC<BatchCsvInputProps> = ({
  csvText,
  onCsvTextChange,
  onFileUpload,
  onParseCsv,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-400">CSV Content (Comma-separated values)</label>
        <label className="flex items-center gap-1.5 text-xs text-emerald-400 cursor-pointer hover:underline">
          <Upload className="w-3.5 h-3.5" /> Upload .csv file
          <input type="file" accept=".csv,text/csv" onChange={onFileUpload} className="hidden" />
        </label>
      </div>
      <textarea
        rows={10}
        placeholder={`asset_tag, serial_number, manufacturer, model_name, device_type, form_factor_u, primary_ip\nSRV-001, SN-DELL-01, Dell, PowerEdge R750, server, 2, 10.0.1.15\nSW-001, SN-CSCO-01, Cisco, Catalyst 9300, switch, 1, 10.0.1.2`}
        value={csvText}
        onChange={(e) => onCsvTextChange(e.target.value)}
        className="w-full bg-surface border border-border rounded-xl p-3 font-mono text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500"
      />
      <button
        type="button"
        onClick={onParseCsv}
        className="px-4 py-2 bg-surface-elevated hover:bg-surface text-foreground border border-border rounded-xl text-xs font-semibold transition"
      >
        Parse & Preview in Spreadsheet
      </button>
    </div>
  );
};
