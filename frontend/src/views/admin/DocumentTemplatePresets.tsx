import React, { useState, useEffect, useCallback } from 'react';
import { Bookmark, Sparkles, Trash2, Save, Check } from 'lucide-react';
import { DocumentTemplatePreset } from '../../types/document';
import { request } from '../../lib/api';
import { dialog } from '../../context/DialogContext';

interface DocumentTemplatePresetsProps {
  templateCode: string;
  currentXml: string;
  onApply: (xml: string) => void;
}

export const DocumentTemplatePresets: React.FC<DocumentTemplatePresetsProps> = ({
  templateCode,
  currentXml,
  onApply,
}) => {
  const [presets, setPresets] = useState<DocumentTemplatePreset[]>([]);
  const [busySlot, setBusySlot] = useState<number | null>(null);
  const [appliedSlot, setAppliedSlot] = useState<number | null>(null);

  const fetchPresets = useCallback(async () => {
    if (!templateCode) return;
    try {
      const data = await request<DocumentTemplatePreset[]>(`/api/v1/document-templates/${templateCode}/presets`);
      setPresets(data || []);
    } catch {
      setPresets([]);
    }
  }, [templateCode]);

  useEffect(() => {
    fetchPresets();
    setAppliedSlot(null);
  }, [fetchPresets]);

  const handleSaveSlot = async (slot: number, existingName?: string) => {
    if (!currentXml.trim()) {
      await dialog.alert('Nội dung XML không được để trống.', 'warning');
      return;
    }
    const namePrompt = await dialog.prompt(
      `Đặt tên cho Mẫu ${slot} (tối đa 3 mẫu cho mỗi loại phiếu, bắt buộc lưu thủ công):`,
      existingName || `Mẫu nhanh ${slot}`
    );
    if (!namePrompt || !namePrompt.trim()) return;

    setBusySlot(slot);
    try {
      await request(`/api/v1/document-templates/${templateCode}/presets/${slot}`, {
        method: 'POST',
        body: JSON.stringify({ name: namePrompt.trim(), xml_content: currentXml }),
      });
      await fetchPresets();
    } catch (err: any) {
      await dialog.alert(err?.message || 'Lỗi khi lưu mẫu thủ công.', 'error');
    } finally {
      setBusySlot(null);
    }
  };

  const handleDeleteSlot = async (slot: number) => {
    const ok = await dialog.confirm(`Bạn có chắc muốn xóa Mẫu ${slot} không?`, 'warning');
    if (!ok) return;

    setBusySlot(slot);
    try {
      await request(`/api/v1/document-templates/${templateCode}/presets/${slot}`, {
        method: 'DELETE',
      });
      await fetchPresets();
    } catch (err: any) {
      await dialog.alert(err?.message || 'Lỗi khi xóa mẫu.', 'error');
    } finally {
      setBusySlot(null);
    }
  };

  const handleApply = (slot: number, xml: string) => {
    onApply(xml);
    setAppliedSlot(slot);
    setTimeout(() => setAppliedSlot(null), 2000);
  };

  const slots = [1, 2, 3];

  return (
    <div className="flex items-center gap-2 p-2 bg-surface-hover/30 border border-border/60 rounded-xl">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 pl-1 pr-2 border-r border-border/60">
        <Bookmark className="w-3.5 h-3.5 text-purple-400" />
        <span className="hidden sm:inline">Mẫu lưu sẵn:</span>
      </div>

      <div className="flex flex-1 items-center gap-2 overflow-x-auto">
        {slots.map((slot) => {
          const preset = presets.find((p) => p.slot_number === slot);
          const isBusy = busySlot === slot;
          const isApplied = appliedSlot === slot;

          if (!preset) {
            return (
              <div
                key={slot}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-dashed border-border/80 bg-surface/30 text-xs text-slate-500"
              >
                <span>Mẫu {slot}: (Trống)</span>
                <button
                  type="button"
                  onClick={() => handleSaveSlot(slot)}
                  disabled={isBusy}
                  className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 font-medium text-[11px] transition cursor-pointer"
                  title={`Lưu thủ công nội dung XML hiện tại vào Mẫu ${slot}`}
                >
                  <Save className="w-3 h-3" />
                  <span>Lưu Mẫu {slot}</span>
                </button>
              </div>
            );
          }

          return (
            <div
              key={slot}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs transition ${
                isApplied
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                  : 'border-purple-500/30 bg-purple-500/5 text-slate-200'
              }`}
            >
              <span className="font-semibold text-purple-400">Mẫu {slot}:</span>
              <span className="max-w-[90px] truncate text-slate-300" title={preset.name}>
                {preset.name}
              </span>

              <button
                type="button"
                onClick={() => handleApply(slot, preset.xml_content)}
                disabled={isBusy}
                className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-[11px] transition shadow-sm cursor-pointer ml-1"
                title="Áp dụng mẫu này vào khung soạn thảo"
              >
                {isApplied ? <Check className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                <span>{isApplied ? 'Đã áp dụng' : 'Áp dụng'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSaveSlot(slot, preset.name)}
                disabled={isBusy}
                className="p-1 rounded hover:bg-surface-hover text-slate-400 hover:text-purple-300 transition cursor-pointer"
                title={`Lưu đè thủ công XML hiện tại vào Mẫu ${slot}`}
              >
                <Save className="w-3 h-3" />
              </button>

              <button
                type="button"
                onClick={() => handleDeleteSlot(slot)}
                disabled={isBusy}
                className="p-1 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition cursor-pointer"
                title={`Xóa Mẫu ${slot}`}
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
