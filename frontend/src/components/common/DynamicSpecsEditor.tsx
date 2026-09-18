import React, { useState, useEffect, useId } from 'react';
import { Plus, Cpu } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { DynamicSpecRowItem, SpecRow } from './DynamicSpecRowItem';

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
            <DynamicSpecRowItem
              key={row.id}
              row={row}
              index={idx}
              isVi={isVi}
              onRowChange={handleRowChange}
              onRemoveRow={handleRemoveRow}
            />
          ))}
        </div>
      )}
    </div>
  );
};
