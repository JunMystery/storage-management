import React from 'react';
import { Item } from '../../types';
import { usePagination } from '../../hooks/usePagination';
import { Pagination } from '../common/Pagination';
import { TableSkeleton } from '../common/TableSkeleton';
import { TableEmptyState } from '../common/TableEmptyState';
import { ItemThumbnail } from '../common/ItemThumbnail';
import { Package, ArrowUpDown, PackageMinus, PackagePlus, Info, Copy } from 'lucide-react';
import { formatStockQty, formatSpoolBreakdown } from '../../lib/formatUom';
import { useI18n } from '../../i18n/useI18n';
import { useContextMenu, ContextMenuAction } from '../../context/ContextMenuContext';
import { getLeafCategory } from '../../lib/formatCategory';

interface InventoryTableProps {
  items: Item[];
  isLoading: boolean;
  onAdjustItem: (item: Item) => void;
  onIssueItem: (item: Item) => void;
  onIntakeItem: (item: Item) => void;
  onSelectItem?: (item: Item) => void;
}

export const InventoryTable: React.FC<InventoryTableProps> = ({
  items,
  isLoading,
  onAdjustItem,
  onIssueItem,
  onIntakeItem,
  onSelectItem,
}) => {
  const { t } = useI18n();
  const { openContextMenu } = useContextMenu();
  const {
    paginatedItems,
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    pageSize,
    goToPage,
    setPageSize,
  } = usePagination(items, { initialPageSize: 20 });

  const getItemRowActions = (item: Item): ContextMenuAction[] => [
    {
      id: 'inspect',
      label: t('assets.inspect') || 'View Details',
      icon: <Info className="w-4 h-4 text-emerald-400" />,
      onClick: () => onSelectItem?.(item),
      variant: 'primary',
    },
    {
      id: 'intake',
      label: t('modules.inventory.intakeStock') || 'Intake Stock',
      icon: <PackagePlus className="w-4 h-4 text-emerald-400" />,
      onClick: () => onIntakeItem(item),
    },
    {
      id: 'issue',
      label: t('modules.inventory.issueParts') || 'Issue Parts',
      icon: <PackageMinus className="w-4 h-4 text-amber-400" />,
      onClick: () => onIssueItem(item),
      disabled: item.total_on_hand <= 0,
    },
    {
      id: 'adjust',
      label: t('modules.inventory.adjustStock') || 'Adjust Balance',
      icon: <ArrowUpDown className="w-4 h-4 text-sky-400" />,
      onClick: () => onAdjustItem(item),
    },
    {
      id: 'copy-sku',
      label: `Copy SKU (${item.sku})`,
      icon: <Copy className="w-4 h-4 text-slate-400" />,
      onClick: () => navigator.clipboard.writeText(item.sku),
      divider: true,
    },
  ];

  return (
    <div className="table-container">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="table-head-row">
            <tr>
              <th className="table-head-cell">{t('inventory.skuAndName')}</th>
              <th className="table-head-cell">{t('inventory.category')}</th>
              <th className="table-head-cell">{t('inventory.stockGauge')}</th>
              <th className="table-head-cell">{t('inventory.onHand')}</th>
              <th className="table-head-cell">{t('inventory.thresholds')}</th>
              <th className="table-head-cell text-right">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60 text-foreground">
            {isLoading ? (
              <TableSkeleton columns={6} rows={7} />
            ) : totalItems === 0 ? (
              <TableEmptyState
                colSpan={6}
                icon={<Package className="w-6 h-6 text-emerald-400" />}
                title={t('inventory.noItemsFound') || 'No Items Found'}
                description={t('modules.inventory.subtitle')}
              />
            ) : (
              paginatedItems.map((item, rIdx) => {
                const maxCap = item.max_stock_level > 0 ? item.max_stock_level : 100;
                const pct = Math.min(100, Math.round((item.total_on_hand / maxCap) * 100));
                const isLow = item.total_on_hand <= item.min_stock_alert && item.total_on_hand > 0;
                const isOut = item.total_on_hand <= 0;
                const spoolBreakdown = formatSpoolBreakdown(item.total_on_hand, item);

                return (
                  <tr
                    key={item.id}
                    onClick={() => onSelectItem?.(item)}
                    onContextMenu={(e) => openContextMenu(e, getItemRowActions(item), item.sku)}
                    style={{ animationDelay: `${Math.min(rIdx * 30, 240)}ms` }}
                    className="hover:bg-surface-elevated/70 transition-colors cursor-pointer group select-none animate-row-enter"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <ItemThumbnail imageUrl={item.image_url} alt={item.name} />
                        <div className="min-w-0">
                          <div className="font-mono font-bold text-emerald-400 text-sm group-hover:underline truncate">{item.sku}</div>
                          <div className="text-foreground font-medium mt-0.5 truncate max-w-[200px]">{item.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-300 font-medium">
                      <span title={getLeafCategory(item.category_path || item.category)} className="truncate block max-w-[160px]">
                        {getLeafCategory(item.category_path || item.category) || t('inventory.generalCategory')}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 min-w-[160px]">
                      <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                        <span className={isOut ? 'text-rose-400 font-bold' : isLow ? 'text-amber-400 font-bold' : 'text-foreground'}>
                          {formatStockQty(item.total_on_hand)} / {maxCap} {item.unit_of_measure}
                        </span>
                        <span className="text-slate-400">{pct}%</span>
                      </div>
                      <div className="w-full bg-surface-elevated border border-border/40 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ease-out ${
                            isOut
                              ? 'bg-rose-500 w-full'
                              : isLow
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.max(5, pct)}%` }}
                        ></div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs">
                      <div className="font-bold text-foreground">
                        {formatStockQty(item.total_on_hand)} {item.unit_of_measure}
                      </div>
                      {spoolBreakdown && (
                        <div className="text-[10px] text-emerald-400 font-sans mt-0.5">{spoolBreakdown}</div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-400 font-mono">
                      <div>Min: {formatStockQty(item.min_stock_alert)}</div>
                      <div>Max: {item.max_stock_level > 0 ? formatStockQty(item.max_stock_level) : '∞'}</div>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => onIntakeItem(item)}
                        className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 active:scale-90 transition-all inline-block"
                        title={t('modules.inventory.intakeStock')}
                      >
                        <PackagePlus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onIssueItem(item)}
                        disabled={item.total_on_hand <= 0}
                        className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 active:scale-90 transition-all inline-block disabled:opacity-30 disabled:cursor-not-allowed"
                        title={t('modules.inventory.issueParts')}
                      >
                        <PackageMinus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onAdjustItem(item)}
                        className="p-1.5 rounded-lg bg-surface-elevated hover:bg-surface text-slate-300 border border-border active:scale-90 transition-all inline-block"
                        title={t('modules.inventory.adjustStock')}
                      >
                        <ArrowUpDown className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        pageSize={pageSize}
        onPageChange={goToPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
};
