import React, { useState } from 'react';
import { Server, Package, Cpu, Check, Copy, Eye, Zap, Edit2 } from 'lucide-react';
import { Item } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { TableSkeleton } from '../common/TableSkeleton';
import { TableEmptyState } from '../common/TableEmptyState';

interface CatalogTableProps {
  items: Item[];
  isLoading: boolean;
  onSelectItem: (item: Item) => void;
  onEditItem?: (item: Item) => void;
  onOpenCreate?: () => void;
}

export const CatalogTable: React.FC<CatalogTableProps> = ({
  items,
  isLoading,
  onSelectItem,
  onEditItem,
  onOpenCreate,
}) => {
  const { t } = useI18n();
  const [copiedSku, setCopiedSku] = useState<string | null>(null);

  const handleCopy = (sku: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(sku);
    setCopiedSku(sku);
    setTimeout(() => setCopiedSku(null), 1500);
  };

  return (
    <div className="table-container">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="table-head-row">
            <tr>
              <th className="table-head-cell">{t('catalog.tableType')}</th>
              <th className="table-head-cell">{t('catalog.tableSku')}</th>
              <th className="table-head-cell">{t('catalog.tableName')}</th>
              <th className="table-head-cell">{t('catalog.tableCategory')}</th>
              <th className="table-head-cell">{t('catalog.tableSpecs')}</th>
              <th className="table-head-cell text-right">{t('catalog.tableStockOnHand')}</th>
              <th className="table-head-cell text-right">{t('catalog.tableActions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {isLoading ? (
              <TableSkeleton columns={7} rows={6} />
            ) : items.length === 0 ? (
              <TableEmptyState
                colSpan={7}
                icon={<Server className="w-6 h-6 text-emerald-400" />}
                title={t('catalog.emptyTitle')}
                description={t('catalog.emptySubtitle')}
                actionLabel={t('catalog.declareNew')}
                onAction={onOpenCreate}
              />
            ) : (
              items.map((item, rIdx) => {
                const isAsset = item.is_serialized;
                return (
                  <tr
                    key={item.id}
                    onClick={() => onSelectItem(item)}
                    style={{ animationDelay: `${Math.min(rIdx * 25, 200)}ms` }}
                    className="hover:bg-surface-elevated/70 transition-colors cursor-pointer group animate-row-enter"
                  >
                  <td className="py-3 px-3.5 whitespace-nowrap">
                    {isAsset ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        <Server className="w-3 h-3" />
                        {t('catalog.typeModel')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        <Package className="w-3 h-3" />
                        {t('catalog.typePart')}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3.5 whitespace-nowrap font-mono">
                    <div className="flex items-center space-x-1.5">
                      <span className="font-semibold text-foreground group-hover:text-emerald-400 transition">
                        {item.sku}
                      </span>
                      <button
                        onClick={(e) => handleCopy(item.sku, e)}
                        title={copiedSku === item.sku ? t('catalog.copied') : t('catalog.copySku')}
                        className="p-1 rounded text-slate-400 hover:text-foreground transition hover:bg-surface-elevated"
                      >
                        {copiedSku === item.sku ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-3.5">
                    <div className="font-medium text-foreground truncate max-w-xs">{item.name}</div>
                    {item.manufacturer && (
                      <div className="text-[11px] text-slate-400 truncate">{item.manufacturer}</div>
                    )}
                  </td>
                  <td className="py-3 px-3.5 whitespace-nowrap text-xs text-slate-300 font-medium">
                    <span title={item.category} className="truncate block max-w-[160px]">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-3 px-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      {item.form_factor_u ? (
                        <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-surface-elevated rounded border border-border font-mono text-[10px]">
                          <Cpu className="w-3 h-3 text-indigo-400" /> {item.form_factor_u}U
                        </span>
                      ) : null}
                      {item.power_watts ? (
                        <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-surface-elevated rounded border border-border font-mono text-[10px]">
                          <Zap className="w-3 h-3 text-amber-400" /> {item.power_watts}W
                        </span>
                      ) : null}
                      {item.unit_of_measure ? (
                        <span className="text-[10px] font-mono text-slate-400">
                          {item.unit_of_measure}
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="py-3 px-3.5 whitespace-nowrap text-right">
                    <span
                      className={`font-mono font-bold text-xs ${
                        item.total_on_hand > 0 ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      {item.total_on_hand} {item.unit_of_measure || 'pcs'}
                    </span>
                  </td>
                  <td className="py-3 px-3.5 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end space-x-1.5">
                      {onEditItem && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditItem(item);
                          }}
                          className="p-1.5 rounded-lg bg-surface-elevated hover:bg-surface text-slate-400 hover:text-indigo-400 border border-border transition inline-flex items-center"
                          title={t('catalog.editItem')}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectItem(item);
                        }}
                        className="p-1.5 rounded-lg bg-surface-elevated hover:bg-surface text-slate-400 hover:text-emerald-400 border border-border transition inline-flex items-center"
                        title={t('catalog.viewDetails')}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
