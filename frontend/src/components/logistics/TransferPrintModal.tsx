import React, { useState, useRef } from 'react';
import { Printer, Download, Code, Eye, X, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface TransferPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  transferNumber: string;
  xmlContent: string;
  printHtml: string;
}

export const TransferPrintModal: React.FC<TransferPrintModalProps> = ({
  isOpen,
  onClose,
  transferNumber,
  xmlContent,
  printHtml,
}) => {
  const { t } = useI18n();
  const [viewMode, setViewMode] = useState<'preview' | 'xml'>('preview');
  const [copiedXml, setCopiedXml] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  if (!isOpen) return null;

  const handlePrint = () => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.focus();
      iframeRef.current.contentWindow.print();
    } else {
      window.print();
    }
  };

  const handleDownloadXml = () => {
    const blob = new Blob([xmlContent], { type: 'application/xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Phieu_Dieu_Chuyen_${transferNumber || 'TRF'}.xml`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyXml = () => {
    navigator.clipboard.writeText(xmlContent);
    setCopiedXml(true);
    setTimeout(() => setCopiedXml(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface border border-border rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-modal-pop">
        {/* Header */}
        <div className="p-4 px-6 border-b border-border flex items-center justify-between bg-surface-hover/30">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h2 className="text-base font-bold text-foreground">
                {t('transactions.transferNoteTitle', { defaultValue: 'Phiếu Điều Chuyển Thiết Bị' })}
              </h2>
              <span className="px-2 py-0.5 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                {transferNumber}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {t('transactions.transferNoteDesc', { defaultValue: 'Phiếu hệ thống chuẩn XML hỗ trợ in ấn A4 và lưu trữ' })}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex bg-slate-900/60 p-1 rounded-xl border border-border/80">
              <button
                type="button"
                onClick={() => setViewMode('preview')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'preview'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Bản In (A4)</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('xml')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'xml'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Code className="w-3.5 h-3.5" />
                <span>Mã XML</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-surface-hover transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-hidden p-4 bg-slate-950/40">
          {viewMode === 'preview' ? (
            <div className="w-full h-[62vh] rounded-xl overflow-hidden border border-border/60 bg-white shadow-inner">
              <iframe
                ref={iframeRef}
                title="Transfer Note Printable Preview"
                srcDoc={printHtml}
                className="w-full h-full border-none"
              />
            </div>
          ) : (
            <div className="relative w-full h-[62vh]">
              <pre className="w-full h-full p-4 overflow-auto rounded-xl bg-slate-900 text-emerald-300 font-mono text-xs border border-border/80 leading-relaxed">
                {xmlContent}
              </pre>
              <button
                onClick={handleCopyXml}
                className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs border border-slate-700 shadow-md cursor-pointer transition-all"
              >
                {copiedXml ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Code className="w-3.5 h-3.5" />}
                <span>{copiedXml ? 'Đã sao chép' : 'Sao chép XML'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 px-6 border-t border-border flex items-center justify-between bg-surface-hover/20">
          <button
            type="button"
            onClick={handleDownloadXml}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border hover:border-emerald-500/40 text-xs font-semibold text-slate-300 hover:text-emerald-400 bg-surface hover:bg-emerald-500/5 transition-all cursor-pointer"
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
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-950/40 transition-all cursor-pointer active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>In Phiếu Điều Chuyển</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
