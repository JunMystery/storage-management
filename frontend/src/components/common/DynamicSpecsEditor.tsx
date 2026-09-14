import React, { useState, useEffect, useId } from 'react';
import { Plus, Trash2, Cpu, Sparkles } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

export interface PresetFieldItem {
  key: string;
  label: string;
  unit?: string;
}

export interface DynamicSpecsEditorProps {
  specsJson?: string;
  onChange?: (jsonString: string) => void;
  presetFields?: Array<PresetFieldItem | string>;
  readOnly?: boolean;
  label?: string;
  helperText?: string;
}

interface SpecRow {
  id: string;
  key: string;
  value: string;
  isPreset: boolean;
}

const getContextualValuePlaceholder = (key: string, defaultPlaceholder: string, isVi: boolean): string => {
  const k = key.toLowerCase();
  if (k.includes('cpu') || k.includes('processor')) {
    return isVi ? 'vd: 2x Intel Xeon Gold 6330' : 'e.g. 2x Intel Xeon Gold 6330';
  }
  if (k.includes('ram') || k.includes('memory')) {
    return isVi ? 'vd: 256GB DDR4 ECC' : 'e.g. 256GB DDR4 ECC';
  }
  if (k.includes('storage') || k.includes('disk') || k.includes('drive') || k.includes('bays')) {
    return isVi ? 'vd: 2x 960GB NVMe + 6x 3.84TB SAS' : 'e.g. 2x 960GB NVMe + 6x 3.84TB SAS';
  }
  if (k.includes('raid')) {
    return isVi ? 'vd: PERC H755 Front / Smart Array' : 'e.g. PERC H755 Front / Smart Array';
  }
  if (k.includes('network') || k.includes('port') || k.includes('nic') || k.includes('interface')) {
    return isVi ? 'vd: 2x 10GbE SFP+ + 2x 1GbE RJ45' : 'e.g. 2x 10GbE SFP+ + 2x 1GbE RJ45';
  }
  if (k.includes('power') || k.includes('psu') || k.includes('supply')) {
    return isVi ? 'vd: 2x 1400W Titanium' : 'e.g. 2x 1400W Titanium';
  }
  if (k.includes('speed')) {
    return isVi ? 'vd: 1 Gbps / 10 Gbps / 25 Gbps' : 'e.g. 1 Gbps / 10 Gbps / 25 Gbps';
  }
  if (k.includes('capacity') || k.includes('throughput')) {
    return isVi ? 'vd: 176 Gbps / 3.2 Tbps' : 'e.g. 176 Gbps / 3.2 Tbps';
  }
  if (k.includes('budget') || k.includes('poe')) {
    return isVi ? 'vd: 437W / 740W' : 'e.g. 437W / 740W';
  }
  if (k.includes('voltage')) {
    return isVi ? 'vd: 200-240V AC' : 'e.g. 200-240V AC';
  }
  if (k.includes('current')) {
    return isVi ? 'vd: 16A / 32A' : 'e.g. 16A / 32A';
  }
  return defaultPlaceholder;
};

export const DynamicSpecsEditor: React.FC<DynamicSpecsEditorProps> = ({
  specsJson = '',
  onChange,
  presetFields = [],
  readOnly = false,
  label,
  helperText,
}) => {
  const { t, language } = useI18n();
  const isVi = language === 'vi';
  const baseId = useId();
  const [rows, setRows] = useState<SpecRow[]>([]);

  // Sync rows from incoming specsJson and presetFields
  useEffect(() => {
    let parsed: Record<string, any> = {};
    if (specsJson && specsJson.trim() !== '') {
      try {
        parsed = JSON.parse(specsJson);
      } catch {
        parsed = {};
      }
    }

    const normalizedPresets: PresetFieldItem[] = presetFields.map((p) =>
      typeof p === 'string' ? { key: p, label: p } : p
    );

    const newRows: SpecRow[] = [];
    const seenKeys = new Set<string>();

    // 1. Add existing key-values from specsJson
    Object.entries(parsed).forEach(([k, v], idx) => {
      seenKeys.add(k.toLowerCase());
      const isPreset = normalizedPresets.some(
        (p) => p.label.toLowerCase() === k.toLowerCase() || p.key.toLowerCase() === k.toLowerCase()
      );
      newRows.push({
        id: `${baseId}-row-${idx}`,
        key: k,
        value: v !== null && v !== undefined ? String(v) : '',
        isPreset,
      });
    });

    // 2. Add preset fields that haven't been filled yet (only in edit mode)
    if (!readOnly) {
      normalizedPresets.forEach((preset, pIdx) => {
        const pLabel = preset.label || preset.key;
        if (!seenKeys.has(pLabel.toLowerCase()) && !seenKeys.has(preset.key.toLowerCase())) {
          newRows.push({
            id: `${baseId}-preset-${pIdx}`,
            key: preset.unit ? `${pLabel} (${preset.unit})` : pLabel,
            value: '',
            isPreset: true,
          });
        }
      });
    }

    setRows(newRows);
  }, [specsJson, presetFields, readOnly, baseId]);

  const emitChange = (updatedRows: SpecRow[]) => {
    if (!onChange) return;
    const obj: Record<string, string> = {};
    updatedRows.forEach((r) => {
      const k = r.key.trim();
      const v = r.value.trim();
      if (k && v) {
        obj[k] = v;
      }
    });
    onChange(Object.keys(obj).length > 0 ? JSON.stringify(obj) : '');
  };

  const handleRowChange = (index: number, field: 'key' | 'value', val: string) => {
    const updated = [...rows];
    updated[index] = { ...updated[index], [field]: val };
    setRows(updated);
    emitChange(updated);
  };

  const handleAddRow = () => {
    const newRow: SpecRow = {
      id: `${baseId}-custom-${Date.now()}`,
      key: '',
      value: '',
      isPreset: false,
    };
    const updated = [...rows, newRow];
    setRows(updated);
    emitChange(updated);
  };

  const handleRemoveRow = (index: number) => {
    const updated = rows.filter((_, i) => i !== index);
    setRows(updated);
    emitChange(updated);
  };

  if (readOnly) {
    const activeRows = rows.filter((r) => r.value.trim() !== '');
    if (activeRows.length === 0) {
      return (
        <div className="text-xs text-slate-500 italic py-1">
          {t('common.noData')}
        </div>
      );
    }
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {activeRows.map((r) => (
          <div key={r.id} className="flex flex-col bg-surface-elevated/40 border border-border/80 px-2.5 py-1.5 rounded-lg">
            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{r.key}</span>
            <span className="text-xs font-semibold text-foreground mt-0.5">{r.value}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
          <Cpu className="w-3.5 h-3.5 text-sky-400" />
          <span>{label || t('catalog.hardwareSpecs')}</span>
        </div>
        <button
          type="button"
          onClick={handleAddRow}
          className="flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-sky-400 hover:text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 rounded-lg transition-colors"
        >
          <Plus className="w-3 h-3" />
          <span>{t('catalog.addSpecField')}</span>
        </button>
      </div>

      {helperText && <p className="text-[11px] text-slate-400">{helperText}</p>}

      {rows.length === 0 ? (
        <div className="p-3 text-center border border-dashed border-border rounded-xl text-xs text-slate-500">
          {t('catalog.noSpecsConfigured')}
        </div>
      ) : (
        <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
          {rows.map((row, idx) => (
            <div key={row.id} className="flex items-center gap-2 p-1.5 bg-surface-elevated/60 border border-border rounded-xl">
              <div className="relative w-2/5">
                <input
                  type="text"
                  placeholder={t('catalog.specNamePlaceholder')}
                  value={row.key}
                  onChange={(e) => handleRowChange(idx, 'key', e.target.value)}
                  className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-sky-500"
                />
                {row.isPreset && (
                  <span className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center text-[9px] text-emerald-400 bg-emerald-500/15 px-1 py-0.5 rounded pointer-events-none">
                    <Sparkles className="w-2.5 h-2.5 mr-0.5" />
                    {t('catalog.presetBadge')}
                  </span>
                )}
              </div>
              <div className="flex-1">
                <input
                  type="text"
                  placeholder={getContextualValuePlaceholder(row.key, t('catalog.specValuePlaceholder'), isVi)}
                  value={row.value}
                  onChange={(e) => handleRowChange(idx, 'value', e.target.value)}
                  className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-sky-500"
                />
              </div>
              <button
                type="button"
                onClick={() => handleRemoveRow(idx)}
                className="p-1 text-slate-400 hover:text-rose-400 hover:bg-rose-500/15 rounded-lg transition-colors"
                title={t('common.delete')}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
