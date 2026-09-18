import React from 'react';
import { AlertTriangle, CheckCircle2, Loader2, Sparkles, RefreshCw } from 'lucide-react';

export interface PreviewResult {
  valid: boolean;
  error?: string;
  xml_content?: string;
  print_html?: string;
}

interface DocumentTemplatePreviewProps {
  isLoading: boolean;
  result: PreviewResult | null;
  onRefresh: () => void;
}

export const DocumentTemplatePreview: React.FC<DocumentTemplatePreviewProps> = ({
  isLoading,
  result,
  onRefresh,
}) => {
  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-3 bg-surface-hover/10 text-slate-400">
        <Loader2 className="w-7 h-7 animate-spin text-purple-400" />
        <span className="text-xs font-mono">Đang biên dịch & kiểm tra cú pháp XML...</span>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-3 bg-surface-hover/10 text-slate-400">
        <Sparkles className="w-8 h-8 text-purple-400/60" />
        <p className="text-xs">Bấm <strong>"Kiểm Tra &amp; Xem Thử"</strong> để nạp dữ liệu mẫu và chạy visual debug.</p>
        <button
          onClick={onRefresh}
          className="px-3.5 py-1.5 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-300 hover:bg-purple-600/30 text-xs font-semibold cursor-pointer"
        >
          Chạy Debug Trực Quan
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col overflow-hidden bg-slate-950">
      {/* Diagnostic Bar */}
      <div className={`px-4 py-2 flex items-center justify-between text-xs font-medium border-b ${
        result.valid
          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
          : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
      }`}>
        <div className="flex items-center gap-2">
          {result.valid ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Cú pháp XML hợp lệ • Đã kẹp thành công dữ liệu mẫu</span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span className="font-semibold">Phát hiện lỗi cú pháp XML</span>
            </>
          )}
        </div>
        <button
          onClick={onRefresh}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface/60 hover:bg-surface border border-border text-slate-300 text-[11px] cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Làm mới</span>
        </button>
      </div>

      {/* Content Area: Error Card or Live Rendered Iframe */}
      <div className="flex-1 overflow-auto p-3">
        {!result.valid ? (
          <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-200 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400">Chi Tiết Lỗi Cú Pháp (XML Parser Output):</h4>
            <pre className="text-xs font-mono bg-black/60 p-3 rounded-lg border border-rose-900/40 whitespace-pre-wrap text-rose-300">
              {result.error || 'Lỗi XML không xác định'}
            </pre>
            <p className="text-[11px] text-rose-400/80 italic">
              Gợi ý: Kiểm tra lại các thẻ đóng mở, ký tự đặc biệt hoặc cú pháp Golang template &#123;&#123;...&#125;&#125;.
            </p>
          </div>
        ) : (
          <div className="w-full h-full min-h-[550px] bg-white rounded-xl shadow-lg overflow-hidden border border-slate-700">
            <iframe
              title="Visual Debug Preview"
              srcDoc={result.print_html || ''}
              className="w-full h-full border-none"
              sandbox="allow-same-origin allow-scripts"
            />
          </div>
        )}
      </div>
    </div>
  );
};
