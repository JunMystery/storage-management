import React, { useState, useMemo } from 'react';
import { X, Hash, Copy, Check, Search } from 'lucide-react';
import { OrderItem } from '../../../types';
import { useI18n } from '../../../i18n/useI18n';
import { DialogPortal } from '../../../components/common/Modal';

interface OrderItemSerialsModalProps {
  isOpen: boolean;
  item: OrderItem | null;
  onClose: () => void;
}

export const OrderItemSerialsModal: React.FC<OrderItemSerialsModalProps> = ({
  isOpen,
  item,
  onClose,
}) => {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const [search, setSearch] = useState('');

  const serials = useMemo(() => item?.serial_numbers || [], [item]);

  const filteredSerials = useMemo(() => {
    if (!search.trim()) return serials;
    const q = search.toLowerCase();
    return serials.filter((s) => s.toLowerCase().includes(q));
  }, [serials, search]);

  if (!isOpen || !item) return null;

  const handleCopyAll = () => {
    navigator.clipboard.writeText(serials.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <DialogPortal isOpen={isOpen} onClose={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface border border-border rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200 max-h-[85vh] flex flex-col"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-surface-elevated/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center">
              <Hash className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">{t('procurement.serialNumbersList')}</h2>
              <div className="text-[11px] font-mono text-sky-400">
                {item.item_sku || item.item_name} ({serials.length})
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-foreground hover:bg-surface-elevated transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Actions bar */}
        <div className="p-3 border-b border-border/60 bg-surface-elevated/20 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('common.search')}
              className="w-full pl-8 pr-3 py-1.5 bg-surface border border-border rounded-lg text-xs font-mono outline-none focus:border-sky-500"
            />
          </div>
          <button
            type="button"
            onClick={handleCopyAll}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-elevated hover:bg-surface border border-border text-xs font-medium text-slate-300 hover:text-sky-400 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? t('procurement.serialsCopied') : t('procurement.copyAllSerials')}</span>
          </button>
        </div>

        {/* Serials List */}
        <div className="p-4 overflow-y-auto max-h-96 space-y-1">
          {filteredSerials.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 italic">
              {t('common.noData')}
            </div>
          ) : (
            filteredSerials.map((sn, idx) => (
              <div
                key={`${sn}-${idx}`}
                className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-surface-elevated/50 hover:bg-surface-elevated border border-border/40 text-xs font-mono"
              >
                <span className="text-slate-500 w-8">#{idx + 1}</span>
                <span className="text-foreground font-semibold flex-1 select-all">{sn}</span>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border/50 bg-surface-elevated/40 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold rounded-xl bg-surface-elevated hover:bg-surface border border-border text-slate-300 hover:text-foreground transition-colors"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </DialogPortal>
  );
};
