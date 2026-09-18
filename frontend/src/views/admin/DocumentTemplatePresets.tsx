import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Bookmark, Sparkles, Trash2, Save, Check, ChevronDown } from 'lucide-react';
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
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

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
  const filledCount = presets.length;

  return (
    <div ref={containerRef} className="relative inline-block text-xs">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer select-none ${
          isOpen
            ? 'bg-purple-600/20 border-purple-500/40 text-purple-300 shadow-sm'
            : 'bg-surface hover:bg-surface-elevated border-border text-slate-300 hover:text-white'
        }`}
      >
        <Bookmark className="w-3.5 h-3.5 text-purple-400" />
        <span>Mẫu lưu sẵn ({filledCount}/3)</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-purple-300' : ''
          }`}
        />
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div className="absolute top-full mt-1.5 left-0 z-40 w-80 sm:w-96 bg-surface border border-border rounded-xl shadow-2xl overflow-hidden backdrop-blur-md animate-in fade-in zoom-in-95 duration-150">
          <div className="px-3.5 py-2.5 border-b border-border bg-surface-elevated/40 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
              <Bookmark className="w-3.5 h-3.5 text-purple-400" />
              <span>Mẫu lưu sẵn</span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">Tối đa 3 mẫu</span>
          </div>

          <div className="p-2 space-y-1.5">
            {slots.map((slot) => {
              const preset = presets.find((p) => p.slot_number === slot);
              const isBusy = busySlot === slot;
              const isApplied = appliedSlot === slot;

              if (!preset) {
                return (
                  <div
                    key={slot}
                    className="flex items-center justify-between p-2 rounded-lg border border-dashed border-border/70 bg-surface-elevated/20 text-xs"
                  >
                    <div className="flex items-center gap-2 text-slate-400">
                      <span className="w-5 h-5 rounded-md bg-surface border border-border/60 flex items-center justify-center font-mono text-[11px] text-slate-400">
                        {slot}
                      </span>
                      <span className="italic text-slate-400">(Trống)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSaveSlot(slot)}
                      disabled={isBusy}
                      className="flex items-center gap-1 px-2 py-1 rounded-md bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 font-medium text-[11px] transition cursor-pointer"
                      title={`Lưu thủ công nội dung XML hiện tại vào Mẫu ${slot}`}
                    >
                      <Save className="w-3 h-3" />
                      <span>Lưu XML hiện tại</span>
                    </button>
                  </div>
                );
              }

              return (
                <div
                  key={slot}
                  className={`flex items-center justify-between p-2 rounded-lg border text-xs transition ${
                    isApplied
                      ? 'border-emerald-500/50 bg-emerald-500/10'
                      : 'border-border/80 bg-surface-elevated/40 hover:bg-surface-elevated/60'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1 pr-2">
                    <span className="w-5 h-5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center justify-center font-mono text-[11px] font-bold shrink-0">
                      {slot}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-slate-200 truncate" title={preset.name}>
                        {preset.name}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleApply(slot, preset.xml_content)}
                      disabled={isBusy}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition shadow-sm cursor-pointer ${
                        isApplied
                          ? 'bg-emerald-600 text-white'
                          : 'bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/30'
                      }`}
                      title="Áp dụng mẫu này vào khung soạn thảo"
                    >
                      {isApplied ? <Check className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                      <span>{isApplied ? 'Đã nạp' : 'Áp dụng'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSaveSlot(slot, preset.name)}
                      disabled={isBusy}
                      className="p-1 rounded-md hover:bg-surface text-slate-400 hover:text-purple-300 transition cursor-pointer"
                      title={`Lưu đè XML hiện tại vào Mẫu ${slot}`}
                    >
                      <Save className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteSlot(slot)}
                      disabled={isBusy}
                      className="p-1 rounded-md hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                      title={`Xóa Mẫu ${slot}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
