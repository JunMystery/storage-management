import React, { useState, useEffect } from 'react';
import { Invoice } from '../../../types';
import { api, getAccessToken } from '../../../lib/api';
import { useI18n } from '../../../i18n/useI18n';
import { DialogPortal } from '../../../components/common/Modal';
import { X, Download, FileText, Loader2, ExternalLink } from 'lucide-react';

interface POInvoicePreviewModalProps {
  isOpen: boolean;
  invoice: Invoice | null;
  onClose: () => void;
}

export const POInvoicePreviewModal: React.FC<POInvoicePreviewModalProps> = ({
  isOpen,
  invoice,
  onClose,
}) => {
  const { t } = useI18n();
  const [xmlContent, setXmlContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !invoice) {
      setXmlContent(null);
      return;
    }

    const fileExt = (invoice.file_type || invoice.file_name || invoice.attachment_file_path || '').toLowerCase();
    if (fileExt.includes('xml')) {
      setLoading(true);
      const url = api.getInvoiceFileUrl(invoice.id);
      const token = getAccessToken();
      fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.text();
        })
        .then((text) => setXmlContent(text))
        .catch(() => setXmlContent('Failed to load XML content'))
        .finally(() => setLoading(false));
    } else {
      setXmlContent(null);
    }
  }, [isOpen, invoice]);

  if (!isOpen || !invoice) return null;

  const fileUrl = api.getInvoiceFileUrl(invoice.id);
  const ext = (invoice.file_type || invoice.file_name || invoice.attachment_file_path || '').toLowerCase();
  const isPdf = ext.includes('pdf');
  const isXml = ext.includes('xml');
  const isImage = ext.includes('jpg') || ext.includes('jpeg') || ext.includes('png') || ext.includes('webp');

  return (
    <DialogPortal isOpen={isOpen} onClose={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface border border-border rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-surface-elevated/40">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <span>{invoice.invoice_number}</span>
                <span className="text-[11px] font-mono text-slate-400 font-normal">
                  ({invoice.file_name || t('procurement.invoiceFile')})
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                {invoice.entity_name} • {t('procurement.previewInvoice')}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <a
              href={fileUrl}
              download={invoice.file_name || `invoice_${invoice.invoice_number}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-surface border border-border rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-surface-elevated transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t('procurement.downloadInvoice')}</span>
            </a>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-foreground rounded-lg hover:bg-surface-elevated transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Viewer */}
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center min-h-[420px] bg-black/20">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400 space-y-2">
              <Loader2 className="w-6 h-6 animate-spin text-sky-400" />
              <span className="text-xs font-mono">{t('common.loading')}...</span>
            </div>
          ) : isPdf ? (
            <iframe
              src={fileUrl}
              title={invoice.file_name || 'Invoice PDF'}
              className="w-full h-[65vh] rounded-xl border border-border bg-white"
            />
          ) : isXml ? (
            <div className="w-full h-[65vh] overflow-auto p-4 bg-surface-elevated border border-border rounded-xl font-mono text-xs text-foreground leading-relaxed whitespace-pre-wrap">
              {xmlContent}
            </div>
          ) : isImage ? (
            <div className="flex items-center justify-center h-full">
              <img
                src={fileUrl}
                alt={invoice.file_name || 'Invoice Scan'}
                className="max-h-[65vh] max-w-full object-contain rounded-xl shadow-lg border border-border"
              />
            </div>
          ) : (
            <div className="text-center py-12 space-y-3">
              <FileText className="w-10 h-10 text-slate-500 mx-auto" />
              <p className="text-xs text-slate-400">{invoice.file_name}</p>
              <a
                href={fileUrl}
                download
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{t('procurement.downloadInvoice')}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </DialogPortal>
  );
};
