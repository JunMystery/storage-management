import React, { useState } from 'react';
import { FileSpreadsheet, X, Check, AlertCircle } from 'lucide-react';
import { Item } from '../../types';
import { api } from '../../lib/api';
import { useI18n } from '../../i18n/useI18n';

interface BatchConsumableModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const CSV_SAMPLE = `SKU,Name,Category,Unit,MinAlert,MaxLevel
CBL-CAT6-1M,Cat6 Patch Cable 1m,Cables,pcs,20,200
SFP-10G-SR,10G SFP+ Transceiver SR,Transceivers,pcs,10,50
RAM-DDR4-32G,32GB DDR4 ECC RDIMM,Memory,pcs,5,30
DRV-SATA-4TB,4TB Enterprise SATA HDD,Storage,pcs,8,40`;

export const BatchConsumableModal: React.FC<BatchConsumableModalProps> = ({
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const [csvText, setCsvText] = useState<string>(CSV_SAMPLE);
  const [parsedItems, setParsedItems] = useState<Array<Partial<Item>>>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const parseCsv = () => {
    try {
      const lines = csvText.trim().split('\n');
      if (lines.length <= 1) {
        setError('CSV must contain a header and at least one item row.');
        return;
      }

      const rows: Array<Partial<Item>> = [];
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const [sku, name, category, unit, minAlert, maxLevel] = line.split(',').map((s) => s.trim());
        if (!sku || !name) continue;

        rows.push({
          sku,
          name,
          category: category || 'Consumables',
          unit_of_measure: unit || 'pcs',
          min_stock_alert: parseInt(minAlert) || 5,
          max_stock_level: parseInt(maxLevel) || 100,
          is_serialized: false,
        });
      }

      if (rows.length === 0) {
        setError('No valid rows found in CSV data.');
        return;
      }

      setParsedItems(rows);
      setError(null);
    } catch (err: any) {
      setError('Failed to parse CSV: ' + err.message);
    }
  };

  const handleSubmit = async () => {
    if (parsedItems.length === 0) {
      parseCsv();
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await api.bulkCreateItems(parsedItems);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to bulk import parts');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface border border-border rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">
                {t('modules.inventory.batchImport')}
              </h2>
              <p className="text-xs text-slate-400">
                Bulk register parts, cables, transceivers, and consumables via CSV
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-foreground hover:bg-surface-elevated transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-300">
                CSV Data (SKU, Name, Category, Unit, MinAlert, MaxLevel)
              </label>
              <button
                type="button"
                onClick={parseCsv}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                Parse & Preview ({parsedItems.length} rows)
              </button>
            </div>
            <textarea
              value={csvText}
              onChange={(e) => {
                setCsvText(e.target.value);
                setParsedItems([]);
              }}
              rows={6}
              className="w-full bg-surface-elevated border border-border rounded-xl p-3 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500 transition"
              placeholder="Paste comma-separated items..."
            />
          </div>

          {/* Parsed Preview Table */}
          {parsedItems.length > 0 && (
            <div className="border border-border rounded-xl overflow-hidden">
              <div className="bg-surface-elevated px-3 py-2 border-b border-border text-xs font-semibold text-foreground">
                Preview ({parsedItems.length} items ready to import)
              </div>
              <div className="max-h-48 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="table-head-row sticky top-0">
                    <tr>
                      <th className="table-head-cell">{t('inventory.sku')}</th>
                      <th className="table-head-cell">{t('common.name')}</th>
                      <th className="table-head-cell">{t('inventory.category')}</th>
                      <th className="table-head-cell">{t('common.unit')}</th>
                      <th className="table-head-cell">{t('inventory.minAlertThreshold')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {parsedItems.map((item, idx) => (
                      <tr key={idx} className="hover:bg-surface-elevated/30">
                        <td className="px-3 py-1.5 font-mono text-emerald-400">{item.sku}</td>
                        <td className="px-3 py-1.5 text-foreground">{item.name}</td>
                        <td className="px-3 py-1.5 text-slate-400">{item.category}</td>
                        <td className="px-3 py-1.5 text-slate-400">{item.unit_of_measure}</td>
                        <td className="px-3 py-1.5 font-mono text-slate-300">{item.min_stock_alert}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 p-5 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-surface-elevated hover:bg-surface text-foreground border border-border text-xs font-semibold transition"
          >
            {t('core.common.cancel')}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-900/20 transition disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            <span>
              {isSubmitting
                ? 'Importing...'
                : parsedItems.length > 0
                ? `Import ${parsedItems.length} Items`
                : 'Parse & Import'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
