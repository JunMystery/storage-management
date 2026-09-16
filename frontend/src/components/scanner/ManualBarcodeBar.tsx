import React, { useState } from 'react';
import { Keyboard, ArrowRight, X } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface ManualBarcodeBarProps {
  onScan: (code: string) => void;
  disabled?: boolean;
}

export const ManualBarcodeBar: React.FC<ManualBarcodeBarProps> = ({ onScan, disabled }) => {
  const { t } = useI18n();
  const [inputVal, setInputVal] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputVal.trim();
    if (!trimmed) return;
    onScan(trimmed);
    setInputVal('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-2 bg-surface border border-border rounded-xl p-2 shadow-sm"
    >
      <div className="relative flex-1">
        <Keyboard className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          disabled={disabled}
          placeholder={t('scanner.enterBarcode')}
          className="w-full bg-surface-elevated border border-border rounded-lg pl-9 pr-8 py-2 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
        />
        {inputVal && (
          <button
            type="button"
            onClick={() => setInputVal('')}
            title={t('scanner.clearInput')}
            className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <button
        type="submit"
        disabled={disabled || !inputVal.trim()}
        className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-xs font-semibold shadow transition"
      >
        <span>{t('scanner.scanManualBtn')}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </form>
  );
};
