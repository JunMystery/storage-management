import React from 'react';
import { RotateCcw, RefreshCw, Save } from 'lucide-react';

interface DocumentTemplateFooterProps {
  isSaving: boolean;
  isLoading: boolean;
  hasSelectedCode: boolean;
  onRestoreDefault: () => void;
  onRefresh: () => void;
  onClose: () => void;
  onSave: () => void;
}

export const DocumentTemplateFooter: React.FC<DocumentTemplateFooterProps> = ({
  isSaving,
  isLoading,
  hasSelectedCode,
  onRestoreDefault,
  onRefresh,
  onClose,
  onSave,
}) => {
  return (
    <div className="p-3.5 px-6 border-t border-border flex items-center justify-between bg-surface-hover/20">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onRestoreDefault}
          disabled={isSaving || !hasSelectedCode}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 transition text-xs font-semibold cursor-pointer disabled:opacity-50"
          title="Khôi phục cấu trúc XML mặc định ban đầu"
        >
          <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
          <span>Khôi Phục Mặc Định</span>
        </button>
        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          className="p-1.5 px-2.5 rounded-xl border border-border text-xs text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
          title="Tải lại danh sách"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-1.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-surface-hover transition-all cursor-pointer"
        >
          Đóng
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving || !hasSelectedCode}
          className="flex items-center gap-2 px-5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-purple-950/40 transition-all cursor-pointer active:scale-95"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? 'Đang lưu...' : 'Lưu Mẫu XML'}</span>
        </button>
      </div>
    </div>
  );
};
