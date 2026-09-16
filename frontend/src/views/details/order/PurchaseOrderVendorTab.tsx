import React from 'react';
import { Order } from '../../../types';
import { useI18n } from '../../../i18n/useI18n';
import { PropertyRow, PropertyGroup } from '../../../components/common/PropertyRow';
import { Building, CreditCard, FileText, Calendar, Save, Loader2, DollarSign } from 'lucide-react';

interface PurchaseOrderVendorTabProps {
  order: Order;
  isEditable?: boolean;
  notes: string;
  setNotes: (v: string) => void;
  referenceTicket: string;
  setReferenceTicket: (v: string) => void;
  invoiceId: string;
  setInvoiceId: (v: string) => void;
  onSaveDraft?: () => void;
  isSaving?: boolean;
}

export const PurchaseOrderVendorTab: React.FC<PurchaseOrderVendorTabProps> = ({
  order,
  isEditable = false,
  notes,
  setNotes,
  referenceTicket,
  setReferenceTicket,
  invoiceId,
  setInvoiceId,
  onSaveDraft,
  isSaving = false,
}) => {
  const { t, formatDate } = useI18n();

  return (
    <div className="space-y-4">
      <PropertyGroup title={t('details.vendorInfo')} icon={<Building className="w-4 h-4 text-sky-400" />}>
        {isEditable ? (
          <div className="space-y-3 p-3 bg-surface rounded-xl border border-border/70">
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                {t('procurement.invoiceNumber')}
              </label>
              <input
                type="text"
                value={invoiceId}
                onChange={(e) => setInvoiceId(e.target.value)}
                placeholder={t('procurement.invoicePlaceholder')}
                className="w-full px-3 py-1.5 bg-surface-elevated border border-border rounded-lg text-xs font-mono text-foreground focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                {t('procurement.referenceTicket')}
              </label>
              <input
                type="text"
                value={referenceTicket}
                onChange={(e) => setReferenceTicket(e.target.value)}
                placeholder={t('procurement.referenceTicketPlaceholder')}
                className="w-full px-3 py-1.5 bg-surface-elevated border border-border rounded-lg text-xs text-foreground focus:border-emerald-500 outline-none"
              />
            </div>
          </div>
        ) : (
          <>
            <PropertyRow label={t('procurement.currency')} value={order.currency || 'USD'} icon={<DollarSign className="w-3.5 h-3.5" />} isMono />
            <PropertyRow label={t('procurement.invoiceNumber')} value={order.invoice_id} icon={<CreditCard className="w-3.5 h-3.5" />} isMono copyable />
            <PropertyRow label={t('procurement.referenceTicket')} value={order.reference_ticket} icon={<FileText className="w-3.5 h-3.5" />} copyable />
          </>
        )}
        <PropertyRow label={t('transactions.timestamp')} value={formatDate(order.created_at)} icon={<Calendar className="w-3.5 h-3.5" />} />
      </PropertyGroup>

      <div className="bg-surface border border-border rounded-2xl p-4 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block">{t('common.notes')}</span>
          {isEditable && onSaveDraft && (
            <button
              type="button"
              onClick={onSaveDraft}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{t('procurement.saveDraft')}</span>
            </button>
          )}
        </div>
        {isEditable ? (
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t('procurement.notesPlaceholder')}
            className="w-full p-3 bg-surface-elevated/60 border border-border/80 rounded-xl text-xs text-foreground font-mono leading-relaxed focus:border-emerald-500 outline-none resize-none"
          />
        ) : (
          order.notes && (
            <p className="text-xs text-foreground bg-surface-elevated/60 p-3 rounded-xl border border-border/80 font-mono leading-relaxed">
              {order.notes}
            </p>
          )
        )}
      </div>
    </div>
  );
};
