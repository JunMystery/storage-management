import React, { useState } from 'react';
import {
  Server,
  Boxes,
  Eye,
  ArrowRightLeft,
  Edit2,
  Trash2,
  AlertTriangle,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Inbox,
} from 'lucide-react';
import { UnifiedInventoryRecord } from '../../types/unifiedInventory';
import { Asset, Item } from '../../types';
import { useI18n } from '../../i18n/useI18n';

interface UnifiedInventoryTableProps {
  records: UnifiedInventoryRecord[];
  isLoading: boolean;
  selectedKeys?: Set<string>;
  onToggleSelect?: (key: string) => void;
  onSelectAll?: () => void;
  onInspectRecord: (record: UnifiedInventoryRecord) => void;
  onRelocateAsset: (asset: Asset) => void;
  onEditAsset: (asset: Asset) => void;
  onDeleteAsset: (asset: Asset) => void;
  onAdjustConsumable: (item: Item) => void;
  onIssueConsumable: (item: Item) => void;
}

const PAGE_SIZE = 25;

export const UnifiedInventoryTable: React.FC<UnifiedInventoryTableProps> = ({
  records,
  isLoading,
  selectedKeys,
  onToggleSelect,
  onSelectAll,
  onInspectRecord,
  onRelocateAsset,
  onEditAsset,
  onDeleteAsset,
  onAdjustConsumable,
  onIssueConsumable,
}) => {
  const { t } = useI18n();
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(records.length / PAGE_SIZE));
  const displayedRecords = records.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const isAllPageSelected =
    displayedRecords.length > 0 &&
    displayedRecords.every((r) => selectedKeys?.has(`${r.type}-${r.id}`));

  if (isLoading) {
    return (
      <div className="bg-surface border border-border rounded-2xl p-12 text-center">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs text-slate-400 font-mono">{t('common.loading')}</p>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="bg-surface border border-border rounded-2xl p-12 text-center">
        <Inbox className="w-12 h-12 text-slate-600 mx-auto mb-3" />
        <h3 className="text-sm font-semibold text-slate-300">{t('common.noResults')}</h3>
        <p className="text-xs text-slate-500 mt-1">{t('common.noData')}</p>
      </div>
    );
  }

  return (
    <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-border bg-surface-elevated/40 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              {onToggleSelect && (
                <th className="py-3 px-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={isAllPageSelected}
                    onChange={onSelectAll}
                    className="w-3.5 h-3.5 rounded border-border text-emerald-500 focus:ring-emerald-500/20 cursor-pointer accent-emerald-500"
                  />
                </th>
              )}
              <th className="py-3 px-4">{t('common.name')} / {t('common.code')}</th>
              <th className="py-3 px-3 w-28">Phân Loại</th>
              <th className="py-3 px-3 w-48">Định Danh / Tồn Kho</th>
              <th className="py-3 px-3 w-48">{t('nav.locations')}</th>
              <th className="py-3 px-3 w-32">{t('common.status')}</th>
              <th className="py-3 px-4 text-right w-28">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {displayedRecords.map((record) => {
              const isAsset = record.type === 'asset';
              const rowKey = `${record.type}-${record.id}`;
              const isSelected = selectedKeys?.has(rowKey);

              return (
                <tr
                  key={rowKey}
                  onClick={() => onInspectRecord(record)}
                  className={`hover:bg-surface-elevated/60 transition-colors group cursor-pointer ${
                    isSelected ? 'bg-emerald-500/5' : ''
                  }`}
                >
                  {onToggleSelect && (
                    <td
                      className="py-3 px-3 text-center"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSelect(rowKey);
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected || false}
                        onChange={() => {}}
                        className="w-3.5 h-3.5 rounded border-border text-emerald-500 focus:ring-emerald-500/20 cursor-pointer accent-emerald-500"
                      />
                    </td>
                  )}
                  {/* Name & Code */}
                  <td className="py-3 px-4">
                    <div className="font-semibold text-foreground group-hover:text-emerald-400 transition-colors">
                      {record.name}
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-mono mt-0.5">
                      <span>{record.code}</span>
                      {record.modelOrSubtext && (
                        <>
                          <span className="text-slate-600">•</span>
                          <span className="font-sans truncate max-w-[200px]">{record.modelOrSubtext}</span>
                        </>
                      )}
                    </div>
                  </td>

                  {/* Type Badge */}
                  <td className="py-3 px-3">
                    {isAsset ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                        <Server className="w-3 h-3" />
                        <span>Thiết Bị</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        <Boxes className="w-3 h-3" />
                        <span>Vật Tư</span>
                      </span>
                    )}
                  </td>

                  {/* Identifier / Qty */}
                  <td className="py-3 px-3">
                    {isAsset ? (
                      <div>
                        {record.identifierOrQuantity.serialNumber ? (
                          <span className="font-mono text-[11px] px-1.5 py-0.5 bg-surface-elevated rounded border border-border text-slate-200">
                            {record.identifierOrQuantity.serialNumber}
                          </span>
                        ) : (
                          <span className="text-slate-500 italic text-[11px]">Không có Serial</span>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-foreground text-xs">
                          {record.identifierOrQuantity.quantity ?? 0}
                        </span>
                        <span className="text-slate-400 text-[11px]">
                          {record.identifierOrQuantity.unitOfMeasure || 'Đơn vị'}
                        </span>
                        {record.identifierOrQuantity.isOutOfStock ? (
                          <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                            Hết hàng
                          </span>
                        ) : record.identifierOrQuantity.isLowStock ? (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[10px] font-medium bg-amber-500/15 text-amber-400 border border-amber-500/30">
                            <AlertTriangle className="w-2.5 h-2.5" />
                            <span>Sắp hết</span>
                          </span>
                        ) : null}
                      </div>
                    )}
                  </td>

                  {/* Location & Rack */}
                  <td className="py-3 px-3">
                    <div className="text-slate-200 truncate max-w-[180px]">{record.locationName}</div>
                    {record.rackPlacement && (
                      <div className="text-[10px] font-mono text-emerald-400/90 mt-0.5">
                        {record.rackPlacement}
                      </div>
                    )}
                  </td>

                  {/* Status */}
                  <td className="py-3 px-3">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize bg-surface-elevated text-slate-300 border border-border">
                      {record.status.replace('_', ' ')}
                    </span>
                  </td>

                  {/* Quick Action Buttons */}
                  <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onInspectRecord(record)}
                        title={t('common.actions')}
                        className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-surface-elevated transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      {isAsset && record.rawAsset ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onRelocateAsset(record.rawAsset!)}
                            title={t('nav.dispatch')}
                            className="p-1 rounded-md text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                          >
                            <ArrowRightLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditAsset(record.rawAsset!)}
                            title={t('common.edit')}
                            className="p-1 rounded-md text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteAsset(record.rawAsset!)}
                            title={t('common.delete')}
                            className="p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : record.rawItem ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onAdjustConsumable(record.rawItem!)}
                            title="Điều chỉnh tồn kho"
                            className="p-1 rounded-md text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 transition-colors"
                          >
                            <Sliders className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onIssueConsumable(record.rawItem!)}
                            title="Xuất vật tư"
                            className="p-1 rounded-md text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                          >
                            <ArrowRightLeft className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-border bg-surface-elevated/20 text-xs">
          <span className="text-slate-400">
            {t('common.showing')} {(currentPage - 1) * PAGE_SIZE + 1} -{' '}
            {Math.min(currentPage * PAGE_SIZE, records.length)} {t('common.of')} {records.length}{' '}
            {t('common.records')}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1 rounded-lg border border-border text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-surface-elevated transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-mono text-[11px] text-slate-300">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1 rounded-lg border border-border text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-surface-elevated transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
