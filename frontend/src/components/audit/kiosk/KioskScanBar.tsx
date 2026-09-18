import React from 'react';
import { ScanBarcode, Check, AlertTriangle } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';

interface KioskScanBarProps {
  barcode: string;
  qty: number;
  scanning: boolean;
  canScan: boolean;
  scanMessage: { type: 'success' | 'error'; text: string } | null;
  barcodeInputRef: React.RefObject<HTMLInputElement>;
  onBarcodeChange: (val: string) => void;
  onQtyChange: (val: number) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const KioskScanBar: React.FC<KioskScanBarProps> = ({
  barcode,
  qty,
  scanning,
  canScan,
  scanMessage,
  barcodeInputRef,
  onBarcodeChange,
  onQtyChange,
  onSubmit,
}) => {
  const { t } = useI18n();

  return (
    <div className="bg-card border border-border rounded-2xl p-4 shadow-sm space-y-3">
      <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <ScanBarcode className="w-5 h-5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            ref={barcodeInputRef}
            type="text"
            value={barcode}
            onChange={(e) => onBarcodeChange(e.target.value)}
            placeholder={t('locations.scanBarcodeInput')}
            autoFocus
            className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <input
            type="number"
            min="1"
            value={qty}
            onChange={(e) => onQtyChange(Math.max(1, parseInt(e.target.value, 10) || 1))}
            className="w-20 py-2.5 px-3 bg-background border border-border rounded-xl text-sm font-mono text-center text-foreground focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={scanning || !canScan}
            className="flex-1 sm:flex-none px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 shadow transition-colors disabled:opacity-50"
          >
            <span>{scanning ? '...' : t('locations.recordScanBtn')}</span>
          </button>
        </div>
      </form>

      {scanMessage && (
        <div
          className={`p-3 rounded-xl flex items-center space-x-2 text-xs font-medium ${
            scanMessage.type === 'success'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
          }`}
        >
          {scanMessage.type === 'success' ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{scanMessage.text}</span>
        </div>
      )}
    </div>
  );
};
