import React, { useState, useEffect, useMemo } from 'react';
import { Invoice } from '../../../types';
import { api } from '../../../lib/api';
import { useI18n } from '../../../i18n/useI18n';
import { ComboBox, ComboBoxOption } from '../../../components/common/ComboBox';
import { X, UploadCloud, Link as LinkIcon, Loader2, AlertCircle, FileText } from 'lucide-react';

interface POInvoiceUploadModalProps {
  isOpen: boolean;
  orderId: string;
  orderCurrency?: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const POInvoiceUploadModal: React.FC<POInvoiceUploadModalProps> = ({
  isOpen,
  orderId,
  orderCurrency = 'USD',
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const [mode, setMode] = useState<'upload' | 'link'>('upload');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Upload fields
  const [file, setFile] = useState<File | null>(null);
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [entityName, setEntityName] = useState('');
  const [totalAmount, setTotalAmount] = useState<string>('');
  const [taxAmount, setTaxAmount] = useState<string>('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');

  // Link existing fields
  const [existingInvoices, setExistingInvoices] = useState<Invoice[]>([]);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState('');
  const [isLoadingExisting, setIsLoadingExisting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setFile(null);
      setInvoiceNumber('');
      setEntityName('');
      setTotalAmount('');
      setTaxAmount('');
      setNotes('');
      setSelectedInvoiceId('');

      if (mode === 'link') {
        setIsLoadingExisting(true);
        api.listInvoices()
          .then((res) => setExistingInvoices(res || []))
          .catch(() => {})
          .finally(() => setIsLoadingExisting(false));
      }
    }
  }, [isOpen, mode]);

  const existingOptions: ComboBoxOption[] = useMemo(() => {
    return existingInvoices.map((inv) => ({
      value: inv.id,
      label: `${inv.invoice_number} — ${inv.entity_name}`,
      sublabel: `${inv.total_amount.toLocaleString()} ${inv.currency || orderCurrency} • ${inv.issue_date?.slice(0, 10) || ''}`,
    }));
  }, [existingInvoices, orderCurrency]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      setIsSubmitting(true);
      if (mode === 'upload') {
        if (!invoiceNumber.trim()) {
          setError(t('procurement.invoicePlaceholder'));
          return;
        }
        if (!entityName.trim()) {
          setError(t('procurement.vendorPlaceholder'));
          return;
        }

        const formData = new FormData();
        formData.append('invoice_number', invoiceNumber.trim());
        formData.append('entity_name', entityName.trim());
        formData.append('total_amount', totalAmount || '0');
        formData.append('tax_amount', taxAmount || '0');
        formData.append('currency', orderCurrency);
        formData.append('issue_date', issueDate);
        formData.append('notes', notes);
        if (file) {
          formData.append('file', file);
        }

        await api.attachOrderInvoice(orderId, formData);
      } else {
        if (!selectedInvoiceId) {
          setError(t('procurement.selectInvoiceToLink'));
          return;
        }
        await api.linkOrderInvoice(orderId, selectedInvoiceId, notes);
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to attach invoice');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-surface border border-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-surface-elevated/40">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">{t('procurement.attachInvoice')}</h3>
              <p className="text-[11px] text-slate-400">{t('procurement.vendorInvoicesDesc')}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-foreground rounded-lg hover:bg-surface-elevated transition-colors cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="p-4 pb-0">
          <div className="flex bg-surface-elevated p-1 rounded-xl border border-border text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode('upload')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                mode === 'upload' ? 'bg-emerald-500 text-white shadow-sm font-bold' : 'text-slate-400 hover:text-foreground'
              }`}
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>{t('procurement.uploadNewInvoice')}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('link')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                mode === 'link' ? 'bg-emerald-500 text-white shadow-sm font-bold' : 'text-slate-400 hover:text-foreground'
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5" />
              <span>{t('procurement.linkExistingInvoice')}</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-xs">
          {error && (
            <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-2 text-rose-400 text-[11px]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'upload' ? (
            <>
              {/* File drop zone */}
              <div className="border border-dashed border-border/80 hover:border-emerald-500/60 rounded-xl p-3 text-center bg-surface-elevated/30 transition-colors">
                <input
                  type="file"
                  id="invoice-file-input"
                  accept=".pdf,.xml,.jpg,.jpeg,.png,.webp"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <label htmlFor="invoice-file-input" className="cursor-pointer block space-y-1">
                  <UploadCloud className="w-6 h-6 mx-auto text-emerald-400" />
                  <div className="text-[11px] font-semibold text-foreground">
                    {file ? file.name : t('procurement.uploadNewInvoice')}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {file ? `${(file.size / 1024).toFixed(1)} KB` : t('procurement.invoiceFileTypesNotice')}
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                    {t('procurement.invoiceNumber')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    placeholder="VD: INV-2026-001"
                    className="w-full px-3 py-1.5 bg-surface-elevated border border-border rounded-lg text-xs font-mono text-foreground focus:border-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                    {t('procurement.vendor')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={entityName}
                    onChange={(e) => setEntityName(e.target.value)}
                    placeholder="VD: Dell Vietnam Ltd."
                    className="w-full px-3 py-1.5 bg-surface-elevated border border-border rounded-lg text-xs text-foreground focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                    {t('procurement.amount')} ({orderCurrency})
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-3 py-1.5 bg-surface-elevated border border-border rounded-lg text-xs font-mono text-foreground focus:border-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                    Thuế ({orderCurrency})
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={taxAmount}
                    onChange={(e) => setTaxAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-3 py-1.5 bg-surface-elevated border border-border rounded-lg text-xs font-mono text-foreground focus:border-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                    {t('procurement.issueDate')}
                  </label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full px-3 py-1.5 bg-surface-elevated border border-border rounded-lg text-xs font-mono text-foreground focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>
            </>
          ) : (
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1.5">
                {t('procurement.selectInvoiceToLink')} *
              </label>
              <ComboBox
                options={existingOptions}
                value={selectedInvoiceId}
                onChange={setSelectedInvoiceId}
                placeholder={isLoadingExisting ? `${t('common.loading')}...` : t('procurement.selectInvoiceToLink')}
                searchable
                size="sm"
              />
            </div>
          )}

          <div>
            <label className="text-[11px] font-semibold text-slate-400 block mb-1">
              {t('common.notes')}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('procurement.notesPlaceholder') || 'Ghi chú hóa đơn / đợt giao hàng...'}
              className="w-full p-2 bg-surface-elevated/60 border border-border rounded-xl text-xs text-foreground focus:border-emerald-500 outline-none resize-none font-mono"
            />
          </div>

          {/* Footer */}
          <div className="pt-2 flex items-center justify-end space-x-2 border-t border-border/60">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs text-slate-400 hover:text-foreground font-semibold transition-colors cursor-pointer"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center space-x-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-950/20 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5" />}
              <span>{mode === 'upload' ? t('procurement.uploadNewInvoice') : t('procurement.linkExistingInvoice')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
