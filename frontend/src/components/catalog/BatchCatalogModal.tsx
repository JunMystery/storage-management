import React, { useState } from 'react';
import { FileSpreadsheet, Server, Package, AlertCircle, FileText } from 'lucide-react';
import { Modal } from '../common/Modal';
import { request } from '../../lib/api';
import { useI18n } from '../../i18n/useI18n';

interface BatchCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CSV_SAMPLE = `Type,SKU,Name,Category,Manufacturer,ModelName,FormFactorU,PowerWatts,Unit,MinAlert,MaxLevel
part,SFP-10G-SR,10G SFP+ Optical Transceiver,Transceivers,,,,,,pcs,10,100
part,CBL-CAT6-2M,Cat6 Patch Cable 2m,Patch Cables,,,,,,pcs,25,250
model,SRV-DELL-R750,Dell PowerEdge R750 2U,Servers,Dell,PowerEdge R750,2,750,pcs,0,0
model,SW-CISCO-9300,Cisco Catalyst 9300 48P,Networking,Cisco,Catalyst 9300,1,350,pcs,0,0`;

export const BatchCatalogModal: React.FC<BatchCatalogModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const [csvText, setCsvText] = useState<string>(CSV_SAMPLE);
  const [parsedItems, setParsedItems] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const parseCsv = () => {
    try {
      const lines = csvText.trim().split('\n');
      if (lines.length <= 1) {
        setError(t('catalog.batchParseError'));
        return;
      }

      const rows: any[] = [];
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const [
          rawType,
          sku,
          name,
          category,
          manufacturer,
          modelName,
          ffU,
          power,
          unit,
          minAlert,
          maxLevel,
        ] = line.split(',').map((s) => s.trim());

        if (!sku || !name) continue;

        const isModel = rawType.toLowerCase() === 'model';
        rows.push({
          sku,
          name,
          category: category || (isModel ? 'Servers' : 'Consumables'),
          is_serialized: isModel,
          unit_of_measure: unit || 'pcs',
          manufacturer: isModel ? manufacturer || undefined : undefined,
          model_name: isModel ? modelName || name : undefined,
          device_type: isModel ? 'server' : undefined,
          form_factor_u: isModel ? parseInt(ffU) || 1 : 1,
          power_watts: isModel ? parseInt(power) || 0 : 0,
          min_stock_alert: isModel ? 0 : parseInt(minAlert) || 5,
          max_stock_level: isModel ? 0 : parseInt(maxLevel) || 100,
        });
      }

      if (rows.length === 0) {
        setError(t('catalog.batchParseError'));
        return;
      }

      setParsedItems(rows);
      setError(null);
    } catch (err: any) {
      setError(err?.message || 'Failed to parse CSV');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedItems.length === 0) {
      parseCsv();
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await request('/api/v1/items/bulk', {
        method: 'POST',
        body: JSON.stringify(parsedItems),
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to import batch catalog items');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('catalog.batchImportTitle')}>
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <p className="text-xs text-slate-400 leading-relaxed">
          {t('catalog.batchImportSubtitle')}
        </p>

        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">CSV Data</span>
          <button
            type="button"
            onClick={() => {
              setCsvText(CSV_SAMPLE);
              setParsedItems([]);
              setError(null);
            }}
            className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-semibold"
          >
            <FileText className="w-3.5 h-3.5" />
            {t('catalog.batchSampleTemplate')}
          </button>
        </div>

        <textarea
          rows={6}
          value={csvText}
          onChange={(e) => {
            setCsvText(e.target.value);
            setParsedItems([]);
          }}
          placeholder={t('catalog.batchCsvPlaceholder')}
          className="w-full font-mono text-[11px] bg-surface border border-border rounded-xl p-3 text-foreground focus:outline-none focus:border-emerald-500 transition-colors"
        />

        {parsedItems.length > 0 && (
          <div className="bg-surface-elevated/40 border border-border p-3 rounded-xl max-h-36 overflow-y-auto space-y-1.5">
            <div className="text-[11px] font-bold text-emerald-400 mb-1">
              {t('catalog.batchRowsParsed', { count: parsedItems.length })}
            </div>
            {parsedItems.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-xs py-1 border-b border-border/40 last:border-0"
              >
                <div className="flex items-center space-x-2">
                  {item.is_serialized ? (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 inline-flex items-center gap-1">
                      <Server className="w-3 h-3" /> Model
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 inline-flex items-center gap-1">
                      <Package className="w-3 h-3" /> Part
                    </span>
                  )}
                  <span className="font-mono text-foreground font-semibold">{item.sku}</span>
                  <span className="text-slate-400 truncate max-w-xs">{item.name}</span>
                </div>
                <span className="text-[10px] text-slate-500">{item.category}</span>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 text-rose-400 text-xs bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-xl">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-between items-center pt-2 border-t border-border">
          <button
            type="button"
            onClick={parseCsv}
            className="px-3.5 py-1.5 rounded-xl border border-border text-xs text-slate-300 hover:bg-surface-elevated transition flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Parse CSV</span>
          </button>

          <div className="flex space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl border border-border text-xs text-slate-300 hover:bg-surface-elevated transition"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSubmitting || parsedItems.length === 0}
              className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow transition disabled:opacity-50"
            >
              {isSubmitting ? t('common.saving') : t('catalog.batchImport')}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
