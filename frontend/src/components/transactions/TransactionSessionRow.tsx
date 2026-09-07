import React from 'react';
import { ChevronRight, ChevronDown, Copy, ArrowRight, User, ExternalLink, Package } from 'lucide-react';
import { MovementLedgerEntry } from '../../types';
import { useI18n } from '../../i18n/useI18n';

export interface TransactionSession {
  sessionId: string;
  movementType: string;
  timestamp: string;
  userName: string;
  items: MovementLedgerEntry[];
  sourcePath: string;
  destPath: string;
  hasMultipleDestinations: boolean;
  notes?: string;
}

interface TransactionSessionRowProps {
  session: TransactionSession;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onSelectTransaction?: (tx: MovementLedgerEntry) => void;
}

const getTypeColor = (type: string): string => {
  switch (type.toLowerCase()) {
    case 'inbound': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    case 'relocation': return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
    case 'deployment': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
    case 'outbound': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    case 'rma_out':
    case 'rma_in': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  }
};

export const TransactionSessionRow: React.FC<TransactionSessionRowProps> = ({
  session,
  isExpanded,
  onToggleExpand,
  onSelectTransaction,
}) => {
  const { t, formatDate } = useI18n();

  const handleCopyId = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(session.sessionId);
  };

  return (
    <>
      <tr
        onClick={onToggleExpand}
        className={`border-b border-border/60 transition-colors cursor-pointer select-none ${
          isExpanded ? 'bg-surface-elevated/80' : 'hover:bg-surface-elevated/40'
        }`}
      >
        <td className="py-3 px-3 w-8">
          <button
            type="button"
            className="p-1 rounded text-slate-400 hover:text-white transition-colors"
          >
            {isExpanded ? <ChevronDown className="w-4 h-4 text-emerald-400" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </td>
        <td className="py-3 px-3 font-mono text-[11px] whitespace-nowrap">
          <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
            <span>{session.sessionId}</span>
            <button
              type="button"
              onClick={handleCopyId}
              title={t('transactions.copyTxId')}
              className="hover:text-white p-0.5 rounded text-slate-500"
            >
              <Copy className="w-3 h-3" />
            </button>
          </div>
        </td>
        <td className="py-3 px-3 whitespace-nowrap">
          <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${getTypeColor(session.movementType)}`}>
            {session.movementType.toUpperCase()}
          </span>
        </td>
        <td className="py-3 px-3 whitespace-nowrap">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface border border-border text-[11px] font-mono text-slate-300">
            <Package className="w-3 h-3 text-slate-400" />
            {session.items.length === 1
              ? t('transactions.itemCountSingular')
              : t('transactions.itemsCount').replace('{count}', String(session.items.length))}
          </span>
        </td>
        <td className="py-3 px-3 text-slate-300 max-w-xs truncate text-[11px]">
          <div className="flex items-center gap-1">
            <span className="text-slate-400 truncate max-w-[120px]">
              {session.sourcePath || t('transactions.origin')}
            </span>
            <ArrowRight className="w-3 h-3 text-slate-500 flex-shrink-0" />
            <span className={session.hasMultipleDestinations ? 'text-amber-400 font-medium' : 'text-emerald-400 truncate max-w-[120px]'}>
              {session.hasMultipleDestinations ? t('transactions.multipleDestinations') : (session.destPath || t('transactions.destination'))}
            </span>
          </div>
        </td>
        <td className="py-3 px-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">
          {formatDate(session.timestamp)}
        </td>
        <td className="py-3 px-3 whitespace-nowrap text-[11px] text-slate-300">
          <div className="flex items-center gap-1.5 font-medium">
            <User className="w-3 h-3 text-slate-500" />
            <span>{session.userName || 'System'}</span>
          </div>
        </td>
        <td className="py-3 px-3 text-right text-slate-400 text-[11px] max-w-[160px] truncate">
          {session.notes || '-'}
        </td>
      </tr>

      {isExpanded && (
        <tr className="bg-surface/50 border-b border-border/80">
          <td colSpan={8} className="p-3 pl-11">
            <div className="bg-surface-elevated/40 border border-border rounded-lg overflow-hidden">
              <div className="px-3 py-1.5 bg-surface-elevated/90 border-b border-border text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
                {t('transactions.sessionItems')} ({session.items.length})
              </div>
              <table className="w-full text-left text-[11px]">
                <thead>
                  <tr className="border-b border-border/60 text-slate-400 font-medium">
                    <th className="py-2 px-3">{t('transactions.entity')}</th>
                    <th className="py-2 px-3">{t('transactions.quantity')}</th>
                    <th className="py-2 px-3">{t('transactions.route')}</th>
                    <th className="py-2 px-3">{t('transactions.notes')}</th>
                    <th className="py-2 px-3 text-right">{t('transactions.action')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {session.items.map((item) => (
                    <tr key={item.id} className="hover:bg-surface/80 transition-colors">
                      <td className="py-2 px-3 font-mono">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-foreground">
                            {item.asset_tag || item.item_sku || `Item-${item.id.slice(0, 8)}`}
                          </span>
                          {item.item_sku && item.asset_tag && (
                            <span className="text-[10px] text-slate-500 font-normal">({item.item_sku})</span>
                          )}
                        </div>
                      </td>
                      <td className="py-2 px-3 font-mono font-semibold">
                        <span className={item.quantity >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                          {item.quantity > 0 ? `+${item.quantity}` : item.quantity}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-slate-300">
                        <div className="flex items-center gap-1 text-[10px]">
                          <span className="text-slate-400 truncate max-w-[100px]">{item.source_name_path || '-'}</span>
                          <ArrowRight className="w-2.5 h-2.5 text-slate-500 flex-shrink-0" />
                          <span className="text-emerald-400 truncate max-w-[100px]">{item.dest_name_path || '-'}</span>
                        </div>
                      </td>
                      <td className="py-2 px-3 text-slate-400 truncate max-w-[160px] text-[10px]">
                        {item.notes || '-'}
                      </td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectTransaction?.(item)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 active:scale-95 transition-all"
                        >
                          <ExternalLink className="w-2.5 h-2.5" />
                          {t('assets.inspect') || 'Inspect'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </td>
        </tr>
      )}
    </>
  );
};
