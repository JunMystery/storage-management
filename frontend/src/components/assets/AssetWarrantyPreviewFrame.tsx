import React, { useRef } from 'react';
import { CheckCircle2, Download, Printer } from 'lucide-react';
import { WarrantyDispatchResponse } from '../../types/document';

interface AssetWarrantyPreviewFrameProps {
  result: WarrantyDispatchResponse;
  assetTag: string;
  onClose: () => void;
}

export const AssetWarrantyPreviewFrame: React.FC<AssetWarrantyPreviewFrameProps> = ({
  result,
  assetTag,
  onClose,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const handlePrint = () => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.focus();
      iframeRef.current.contentWindow.print();
    } else {
      window.print();
    }
  };

  const handleDownloadXml = () => {
    if (!result?.xml_content) return;
    const blob = new Blob([result.xml_content], { type: 'application/xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Giay_Bao_Hanh_${result.ticket_number || assetTag}.xml`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Thiết bị đã chuyển sang trạng thái <strong>Bảo hành</strong> thành công.</span>
        </div>

        <div className="w-full h-[52vh] rounded-xl overflow-hidden border border-border/60 bg-white shadow-inner">
          <iframe
            ref={iframeRef}
            title="Warranty Printable Preview"
            srcDoc={result.print_html}
            className="w-full h-full border-none"
          />
        </div>
      </div>

      <div className="p-4 px-6 border-t border-border flex items-center justify-between bg-surface-hover/20">
        <button
          type="button"
          onClick={handleDownloadXml}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border hover:border-cyan-500/40 text-xs font-semibold text-slate-300 hover:text-cyan-400 bg-surface transition-all cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Tải File XML</span>
        </button>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-surface-hover transition-all cursor-pointer"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-lg shadow-cyan-950/40 transition-all cursor-pointer active:scale-95"
          >
            <Printer className="w-4 h-4" />
            <span>In Giấy Bàn Giao</span>
          </button>
        </div>
      </div>
    </>
  );
};
