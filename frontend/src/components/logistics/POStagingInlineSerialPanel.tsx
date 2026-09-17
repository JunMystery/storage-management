import React, { useState } from 'react';
import { QrCode, Clipboard, X, Plus, AlertTriangle } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface POStagingInlineSerialPanelProps {
  receivingQty: number;
  serials: string[];
  onUpdateSerials: (serials: string[]) => void;
  sku: string;
}

export const POStagingInlineSerialPanel: React.FC<POStagingInlineSerialPanelProps> = ({
  receivingQty,
  serials,
  onUpdateSerials,
  sku,
}) => {
  const { t } = useI18n();
  const [scanInput, setScanInput] = useState('');
  const [showBulkPaste, setShowBulkPaste] = useState(false);
  const [bulkText, setBulkText] = useState('');

  const isExceeded = serials.length > receivingQty;
  const nonSnCount = Math.max(0, receivingQty - serials.length);

  const handleAddScan = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && scanInput.trim()) {
      e.preventDefault();
      const val = scanInput.trim();
      if (!serials.includes(val)) {
        onUpdateSerials([...serials, val]);
      }
      setScanInput('');
    }
  };

  const handleApplyBulk = () => {
    const lines = bulkText
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const set = new Set(serials);
    for (const sn of lines) {
      set.add(sn);
    }
    onUpdateSerials(Array.from(set));
    setBulkText('');
    setShowBulkPaste(false);
  };

  const handleRemove = (index: number) => {
    onUpdateSerials(serials.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-surface border border-emerald-500/30 rounded-xl p-3 my-2 space-y-2.5 shadow-inner">
      {/* Header Info */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center space-x-2">
          <QrCode className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold text-foreground">
            Quét Serial / Key cho <span className="font-mono text-emerald-400">{sku}</span>
          </span>
          <span className="text-slate-400 font-sans">
            (Đã scan:{' '}
            <strong className={isExceeded ? 'text-rose-400 font-mono' : 'text-emerald-400 font-mono'}>
              {serials.length}
            </strong>
            /{receivingQty} • Hàng không SN: <strong className="font-mono text-slate-200">{nonSnCount}</strong>)
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setShowBulkPaste(!showBulkPaste)}
            className="flex items-center space-x-1 text-[11px] px-2 py-1 rounded bg-surface-elevated hover:bg-surface border border-border text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <Clipboard className="w-3 h-3 text-cyan-400" />
            <span>{showBulkPaste ? t('common.close') : 'Dán hàng loạt'}</span>
          </button>
          {serials.length > 0 && (
            <button
              type="button"
              onClick={() => onUpdateSerials([])}
              className="text-[11px] px-2 py-1 rounded text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              {t('common.clear')}
            </button>
          )}
        </div>
      </div>

      {isExceeded && (
        <div className="flex items-center space-x-1.5 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2.5 py-1.5 rounded-lg">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>Số lượng Serial ({serials.length}) không được vượt quá số lượng nhập kho ({receivingQty})!</span>
        </div>
      )}

      {/* Bulk Paste Box */}
      {showBulkPaste && (
        <div className="space-y-1.5 p-2 bg-background border border-border rounded-lg">
          <textarea
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            rows={3}
            placeholder="Dán danh sách mã Serial tại đây (mỗi dòng hoặc cách nhau bởi dấu phẩy)..."
            className="w-full bg-surface border border-border rounded p-2 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleApplyBulk}
              className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              Áp Dụng
            </button>
          </div>
        </div>
      )}

      {/* Scanner Input Bar */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={scanInput}
          onChange={(e) => setScanInput(e.target.value)}
          onKeyDown={handleAddScan}
          placeholder="Bắn mã Barcode hoặc gõ Serial rồi nhấn Enter..."
          className="flex-1 bg-background border border-border rounded-lg px-3 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500 transition-colors"
        />
        <button
          type="button"
          onClick={() => {
            if (scanInput.trim() && !serials.includes(scanInput.trim())) {
              onUpdateSerials([...serials, scanInput.trim()]);
              setScanInput('');
            }
          }}
          className="px-3 py-1.5 bg-surface-elevated hover:bg-surface border border-border rounded-lg text-xs font-semibold text-slate-200 hover:text-white flex items-center space-x-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-emerald-400" />
          <span>Thêm</span>
        </button>
      </div>

      {/* Scanned Tag Cloud */}
      {serials.length > 0 && (
        <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1 bg-background/50 rounded-lg border border-border/50">
          {serials.map((sn, sIdx) => (
            <span
              key={`${sn}-${sIdx}`}
              className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-mono bg-surface-elevated border border-border text-slate-200"
            >
              <span>{sn}</span>
              <button
                type="button"
                onClick={() => handleRemove(sIdx)}
                className="text-slate-400 hover:text-rose-400 ml-1 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
