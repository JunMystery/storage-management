import React from 'react';
import { useI18n } from '../../i18n/useI18n';

export const TransactionBadge: React.FC<{ type: string }> = ({ type }) => {
  const { t } = useI18n();

  switch (type) {
    case 'inbound':
      return (
        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 whitespace-nowrap">
          📥 {t('transactions.inbound')}
        </span>
      );
    case 'deployment':
      return (
        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/30 whitespace-nowrap">
          🗄️ {t('transactions.deployment')}
        </span>
      );
    case 'relocation':
      return (
        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 whitespace-nowrap">
          🔄 {t('transactions.relocation')}
        </span>
      );
    case 'unmount':
      return (
        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30 whitespace-nowrap">
          ⬆️ {t('transactions.unmount')}
        </span>
      );
    case 'adjustment':
      return (
        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/30 whitespace-nowrap">
          ⚖️ {t('transactions.adjustment')}
        </span>
      );
    case 'rma_out':
    case 'outbound':
      return (
        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 whitespace-nowrap">
          📤 {t('transactions.outbound')}
        </span>
      );
    default:
      return (
        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-800 text-slate-300 border border-slate-700 capitalize whitespace-nowrap">
          {type}
        </span>
      );
  }
};
