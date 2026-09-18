import React, { useState } from 'react';
import { Order, Invoice } from '../../../types';
import { api } from '../../../lib/api';
import { useI18n } from '../../../i18n/useI18n';
import { dialog } from '../../../context/DialogContext';
import { POInvoiceUploadModal } from './POInvoiceUploadModal';
import { POInvoicePreviewModal } from './POInvoicePreviewModal';
import { POInvoiceMatchSummary, getFileBadge } from './POInvoiceLinkModal';
import { FileText, Plus, Eye, Download, Unlink } from 'lucide-react';

interface POInvoiceMatchingTabProps {
  order: Order;
  onRefresh: () => void;
  isEditable?: boolean;
}

export const POInvoiceMatchingTab: React.FC<POInvoiceMatchingTabProps> = ({
  order,
  onRefresh,
}) => {
  const { t, formatCurrency, formatDate } = useI18n();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [previewingInvoice, setPreviewingInvoice] = useState<Invoice | null>(null);
  const [isUnlinking, setIsUnlinking] = useState(false);

  const invoices = order.invoices || [];
  const currency = order.currency || 'USD';

  const poValuation = (order.items || []).reduce(
    (acc, i) => acc + (i.subtotal || (i.unit_price || 0) * (i.quantity_requested || 0)),
    0
  );

  const totalInvoiced = invoices.reduce((acc, inv) => acc + (inv.total_amount || 0), 0);

  const receivedValuation = (order.items || []).reduce(
    (acc, i) => acc + (i.unit_price || 0) * (i.quantity_fulfilled || 0),
    0
  );

  const handleUnlink = async (inv: Invoice) => {
    const ok = await dialog.confirm(`${t('procurement.unlinkInvoiceConfirm')}: ${inv.invoice_number}`, 'danger');
    if (!ok) {
      return;
    }
    try {
      setIsUnlinking(true);
      await api.unlinkOrderInvoice(order.id, inv.id);
      onRefresh();
    } catch (err: any) {
      dialog.alert(err?.message || 'Failed to unlink invoice', 'error');
    } finally {
      setIsUnlinking(false);
    }
  };

  return (
    <div className="space-y-4">
      <POInvoiceMatchSummary
        poValuation={poValuation}
        receivedValuation={receivedValuation}
        totalInvoiced={totalInvoiced}
        currency={currency}
      />

      {/* Linked Invoices Section */}
      <div className="bg-surface border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between bg-surface-elevated/20">
          <div>
            <h4 className="text-xs font-bold text-foreground flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>{t('procurement.vendorInvoices')}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-surface-elevated border border-border font-bold text-slate-300">
                {invoices.length}
              </span>
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">{t('procurement.vendorInvoicesDesc')}</p>
          </div>

          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-950/20 transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('procurement.attachInvoice')}</span>
          </button>
        </div>

        {invoices.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <FileText className="w-10 h-10 text-slate-500 mx-auto" />
            <div>
              <p className="text-xs font-semibold text-foreground">{t('procurement.noInvoicesLinked')}</p>
              <p className="text-[11px] text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                {t('procurement.noInvoicesLinkedDesc')}
              </p>
            </div>
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-surface-elevated border border-border hover:border-emerald-500/50 rounded-xl text-xs font-semibold text-foreground transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t('procurement.attachInvoice')}</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/80 bg-surface-elevated/40 text-[11px] font-semibold text-slate-400">
                  <th className="py-2.5 px-4">{t('procurement.invoiceNumber')}</th>
                  <th className="py-2.5 px-4">{t('procurement.vendor')}</th>
                  <th className="py-2.5 px-4">{t('procurement.issueDate')}</th>
                  <th className="py-2.5 px-4 text-right">{t('procurement.amount')}</th>
                  <th className="py-2.5 px-4">{t('procurement.invoiceFile')}</th>
                  <th className="py-2.5 px-4 text-right">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50 text-slate-300">
                {invoices.map((inv) => {
                  const hasFile = Boolean(inv.attachment_file_path);
                  return (
                    <tr key={inv.id} className="hover:bg-surface-elevated/30 transition-colors">
                      <td className="py-2.5 px-4 font-mono font-bold text-foreground">
                        {inv.invoice_number}
                      </td>
                      <td className="py-2.5 px-4 text-slate-300">
                        {inv.entity_name}
                      </td>
                      <td className="py-2.5 px-4 text-slate-400 font-mono text-[11px]">
                        {formatDate(inv.issue_date)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-foreground">
                        {formatCurrency(inv.total_amount, inv.currency || currency)}
                      </td>
                      <td className="py-2.5 px-4">
                        {hasFile ? (
                          <div className="flex items-center space-x-1.5">
                            {getFileBadge(inv.file_type || inv.attachment_file_path)}
                            <span className="text-[11px] text-slate-400 truncate max-w-[130px]" title={inv.file_name}>
                              {inv.file_name || 'document'}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-500 italic">—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="flex items-center justify-end space-x-1">
                          {hasFile && (
                            <>
                              <button
                                onClick={() => setPreviewingInvoice(inv)}
                                title={t('procurement.previewInvoice')}
                                className="p-1.5 text-slate-400 hover:text-sky-400 hover:bg-sky-500/10 rounded-lg transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <a
                                href={api.getInvoiceFileUrl(inv.id)}
                                download={inv.file_name || `inv_${inv.invoice_number}`}
                                title={t('procurement.downloadInvoice')}
                                className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </a>
                            </>
                          )}
                          <button
                            onClick={() => handleUnlink(inv)}
                            disabled={isUnlinking}
                            title={t('procurement.unlinkInvoice')}
                            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                          >
                            <Unlink className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <POInvoiceUploadModal
        isOpen={isUploadModalOpen}
        orderId={order.id}
        orderCurrency={currency}
        onClose={() => setIsUploadModalOpen(false)}
        onSuccess={onRefresh}
      />

      <POInvoicePreviewModal
        isOpen={Boolean(previewingInvoice)}
        invoice={previewingInvoice}
        onClose={() => setPreviewingInvoice(null)}
      />
    </div>
  );
};
