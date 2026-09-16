import React, { useState } from 'react';
import { AlertTriangle, Edit2, Check, X, Trash2, Tag } from 'lucide-react';
import { CycleCountItem } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { dialog } from '../../context/DialogContext';
import { TableEmptyState } from '../common/TableEmptyState';

interface AuditItemsTableProps {
  items: CycleCountItem[];
  isBlind: boolean;
  status: string;
  onUpdateCountedQty?: (itemId: string, qty: number) => Promise<void>;
  onDeleteItem?: (itemId: string) => Promise<void>;
}

export const AuditItemsTable: React.FC<AuditItemsTableProps> = ({
  items,
  isBlind,
  status,
  onUpdateCountedQty,
  onDeleteItem,
}) => {
  const { t } = useI18n();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState<number>(0);
  const [isBusy, setIsBusy] = useState<boolean>(false);

  const canEdit = status === 'in_progress' || status === 'draft';
  const showFullMetrics = !isBlind || status === 'reconciling' || status === 'completed';

  const startEdit = (item: CycleCountItem) => {
    setEditingId(item.id);
    setEditQty(item.counted_qty);
  };

  const saveEdit = async (itemId: string) => {
    if (!onUpdateCountedQty || editQty < 0) return;
    setIsBusy(true);
    try {
      await onUpdateCountedQty(itemId, editQty);
      setEditingId(null);
    } finally {
      setIsBusy(false);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleDelete = async (itemId: string) => {
    if (!onDeleteItem) return;
    const ok = await dialog.confirm(t('audits.deleteItemConfirm'), 'danger');
    if (!ok) return;
    setIsBusy(true);
    try {
      await onDeleteItem(itemId);
    } finally {
      setIsBusy(false);
    }
  };

  const colCount = showFullMetrics ? 6 : 4;

  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-lg">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-surface-elevated/60 text-slate-400 font-semibold border-b border-border">
              <th className="p-3.5 pl-4">{t('audits.tagSku')}</th>
              <th className="p-3.5">{t('audits.nameModel')}</th>
              {showFullMetrics && <th className="p-3.5 text-right">{t('audits.expected')}</th>}
              <th className="p-3.5 text-right">{t('audits.counted')}</th>
              {showFullMetrics && <th className="p-3.5 text-right">{t('audits.discrepancy')}</th>}
              <th className="p-3.5 text-right pr-4">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.length === 0 ? (
              <TableEmptyState
                colSpan={colCount}
                icon={<Tag className="w-8 h-8 text-slate-400" />}
                title={t('audits.noItems')}
              />
            ) : (
              items.map((item) => {
                const isEditing = editingId === item.id;
                return (
                  <tr key={item.id} className="hover:bg-surface-elevated/40 transition-colors">
                    <td className="p-3.5 pl-4 font-mono font-bold text-foreground">
                      <div>{item.asset_tag || item.item_sku || '—'}</div>
                      {item.is_misplaced && (
                        <div
                          className="inline-flex items-center space-x-1 mt-1 px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px]"
                          title={`${t('audits.scannedAt')}: ${item.scanned_location_name || 'N/A'} | ${t('audits.expectedAt')}: ${item.expected_location_name || 'N/A'}`}
                        >
                          <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                          <span>{t('audits.misplaced')}</span>
                        </div>
                      )}
                    </td>
                    <td className="p-3.5">
                      <div className="font-semibold text-foreground">{item.item_name || '—'}</div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                        {item.asset_model || item.item_sku || ''}
                      </div>
                    </td>
                    {showFullMetrics && (
                      <td className="p-3.5 text-right font-mono font-medium text-slate-300">
                        {item.expected_qty}
                      </td>
                    )}
                    <td className="p-3.5 text-right font-mono font-bold text-foreground">
                      {isEditing ? (
                        <div className="flex items-center justify-end space-x-1">
                          <input
                            type="number"
                            min="0"
                            value={editQty}
                            onChange={(e) => setEditQty(Math.max(0, parseInt(e.target.value) || 0))}
                            className="w-16 px-1.5 py-0.5 bg-surface border border-emerald-500 rounded text-right font-mono text-xs text-foreground focus:outline-none"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => saveEdit(item.id)}
                            disabled={isBusy}
                            className="p-1 text-emerald-400 hover:bg-emerald-500/10 rounded"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            disabled={isBusy}
                            className="p-1 text-slate-400 hover:bg-surface rounded"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span>{item.counted_qty}</span>
                      )}
                    </td>
                    {showFullMetrics && (
                      <td className="p-3.5 text-right font-mono font-bold">
                        <span className={item.discrepancy !== 0 ? 'text-amber-400' : 'text-slate-500'}>
                          {item.discrepancy > 0 ? `+${item.discrepancy}` : item.discrepancy}
                        </span>
                      </td>
                    )}
                    <td className="p-3.5 text-right pr-4">
                      {canEdit && !isEditing && (
                        <div className="flex items-center justify-end space-x-1">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            title={t('audits.editCount')}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-surface-elevated transition"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            title={t('audits.deleteItem')}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
