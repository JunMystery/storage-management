import React from 'react';
import { UploadCloud } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';

export interface POInvoiceUploadFormSectionProps {
  file: File | null;
  setFile: (file: File | null) => void;
  invoiceNumber: string;
  setInvoiceNumber: (v: string) => void;
  entityName: string;
  setEntityName: (v: string) => void;
  totalAmount: string;
  setTotalAmount: (v: string) => void;
  taxAmount: string;
  setTaxAmount: (v: string) => void;
  issueDate: string;
  setIssueDate: (v: string) => void;
  orderCurrency: string;
}

export const POInvoiceUploadFormSection: React.FC<POInvoiceUploadFormSectionProps> = ({
  file,
  setFile,
  invoiceNumber,
  setInvoiceNumber,
  entityName,
  setEntityName,
  totalAmount,
  setTotalAmount,
  taxAmount,
  setTaxAmount,
  issueDate,
  setIssueDate,
  orderCurrency,
}) => {
  const { t } = useI18n();

  return (
    <>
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
            placeholder={t('procurement.invoiceExample')}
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
            placeholder={t('procurement.vendorExample')}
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
            {t('procurement.tax')} ({orderCurrency})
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
  );
};
