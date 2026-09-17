import React, { useState, useEffect } from 'react';
import { QrCode, Check, ShieldAlert } from 'lucide-react';
import { api } from '../../lib/api';
import { Asset } from '../../types';

interface ConsumableSerialPickerProps {
  itemId: string;
  locationId?: string;
  transferQty: number;
  totalStockAtOrigin: number;
  selectedSerials: string[];
  onSelectedSerialsChange: (serials: string[]) => void;
}

export const ConsumableSerialPicker: React.FC<ConsumableSerialPickerProps> = ({
  itemId,
  locationId,
  transferQty,
  totalStockAtOrigin,
  selectedSerials,
  onSelectedSerialsChange,
}) => {
  const [availableAssets, setAvailableAssets] = useState<Asset[]>([]);
  const [barcodeInput, setBarcodeInput] = useState('');

  useEffect(() => {
    if (!itemId) {
      setAvailableAssets([]);
      return;
    }
    const load = async () => {
      try {
        const list = await api.getItemSerials(itemId, locationId);
        setAvailableAssets(list || []);
      } catch (err) {
        console.error('Failed to load serials for item:', err);
      }
    };
    load();
  }, [itemId, locationId]);

  const serializedTotal = availableAssets.length;
  const nonSerializedTotal = Math.max(0, totalStockAtOrigin - serializedTotal);
  const minRequiredSN = Math.max(0, transferQty - nonSerializedTotal);

  const handleToggleSN = (sn: string) => {
    if (selectedSerials.includes(sn)) {
      onSelectedSerialsChange(selectedSerials.filter((s) => s !== sn));
    } else {
      if (selectedSerials.length < transferQty) {
        onSelectedSerialsChange([...selectedSerials, sn]);
      }
    }
  };

  const handleScanInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && barcodeInput.trim()) {
      e.preventDefault();
      const val = barcodeInput.trim();
      const matched = availableAssets.find((a) => a.serial_number === val || a.asset_tag === val);
      if (matched && !selectedSerials.includes(matched.serial_number)) {
        if (selectedSerials.length < transferQty) {
          onSelectedSerialsChange([...selectedSerials, matched.serial_number]);
        }
      }
      setBarcodeInput('');
    }
  };

  return (
    <div className="bg-surface-elevated/80 border border-border rounded-xl p-3 space-y-2.5 text-xs">
      {/* Stats Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
        <div className="flex items-center space-x-2">
          <QrCode className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold text-foreground">Phân Bổ Serial Khi Điều Chuyển</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono">
          <span className="text-slate-400">
            Tồn không SN: <strong className="text-slate-200">{nonSerializedTotal}</strong>
          </span>
          <span className="text-slate-600">•</span>
          <span className="text-slate-400">
            Tồn có SN: <strong className="text-emerald-400">{serializedTotal}</strong>
          </span>
        </div>
      </div>

      {/* Requirement Notice */}
      {minRequiredSN > 0 ? (
        <div className="flex items-start space-x-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px]">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <div>
            <span>
              Tồn không SN ({nonSerializedTotal}) không đủ để chuyển {transferQty} cái.{' '}
              <strong>Bắt buộc quét ít nhất {minRequiredSN} mã Serial</strong> (Đã chọn:{' '}
              <span className={selectedSerials.length >= minRequiredSN ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                {selectedSerials.length}/{minRequiredSN}
              </span>).
            </span>
          </div>
        </div>
      ) : (
        <div className="flex items-center space-x-1.5 text-[11px] text-slate-400 bg-surface/60 p-2 rounded-lg border border-border/50">
          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>
            Tự động ưu tiên rút {transferQty - selectedSerials.length} hàng không SN. Serial là tùy chọn ({selectedSerials.length}/{transferQty}).
          </span>
        </div>
      )}

      {/* Scan input */}
      {availableAssets.length > 0 && (
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={barcodeInput}
            onChange={(e) => setBarcodeInput(e.target.value)}
            onKeyDown={handleScanInput}
            placeholder="Quét mã Serial bằng đầu đọc barcode..."
            className="flex-1 bg-background border border-border rounded-lg px-2.5 py-1 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500"
          />
        </div>
      )}

      {/* List of Available Serials to Pick */}
      {availableAssets.length > 0 ? (
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
            Danh sách Serial có tại kho nguồn (Click để chọn/bỏ chọn):
          </span>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-1 bg-background/40 rounded-lg border border-border/40">
            {availableAssets.map((ast) => {
              const isSelected = selectedSerials.includes(ast.serial_number);
              return (
                <button
                  type="button"
                  key={ast.id}
                  onClick={() => handleToggleSN(ast.serial_number)}
                  className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-mono transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-500 text-white font-bold shadow-xs'
                      : 'bg-surface-elevated text-slate-300 hover:text-white border border-border'
                  }`}
                >
                  <span>{ast.serial_number}</span>
                  {isSelected && <Check className="w-3 h-3" />}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="text-[11px] text-slate-500 italic">Mặt hàng này tại kho nguồn không có bản ghi Serial nào.</p>
      )}
    </div>
  );
};
