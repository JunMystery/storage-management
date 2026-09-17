import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import { UnifiedInventoryRecord } from '../../types/unifiedInventory';
import { Asset, Item } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { UnifiedInventoryTableRow } from './UnifiedInventoryTableRow';
import { UnifiedInventoryMobileCard } from './UnifiedInventoryMobileCard';
import { PhotoLightboxModal } from '../common/PhotoLightboxModal';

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

interface LightboxState {
  isOpen: boolean;
  imageUrl: string;
  title: string;
  subtitle?: string;
}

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
  const [lightbox, setLightbox] = useState<LightboxState>({
    isOpen: false,
    imageUrl: '',
    title: '',
  });

  const handlePreviewImage = (imageUrl: string, title: string, subtitle?: string) => {
    setLightbox({
      isOpen: true,
      imageUrl,
      title,
      subtitle,
    });
  };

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
      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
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
              <th className="py-3 px-3 w-28">{t('catalog.tableType')}</th>
              <th className="py-3 px-3 w-48">{t('assets.serialNumber')} / {t('inventory.onHand')}</th>
              <th className="py-3 px-3 w-48">{t('nav.locations')}</th>
              <th className="py-3 px-3 w-32">{t('common.status')}</th>
              <th className="py-3 px-4 text-right w-28">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {displayedRecords.map((record) => {
              const rowKey = `${record.type}-${record.id}`;
              return (
                <UnifiedInventoryTableRow
                  key={rowKey}
                  record={record}
                  isSelected={selectedKeys?.has(rowKey)}
                  onToggleSelect={onToggleSelect}
                  onInspectRecord={onInspectRecord}
                  onPreviewImage={handlePreviewImage}
                  onRelocateAsset={onRelocateAsset}
                  onEditAsset={onEditAsset}
                  onDeleteAsset={onDeleteAsset}
                  onAdjustConsumable={onAdjustConsumable}
                  onIssueConsumable={onIssueConsumable}
                />
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Card View */}
      <div className="block md:hidden p-3 space-y-2.5">
        {onToggleSelect && displayedRecords.length > 0 && (
          <div className="flex items-center justify-between px-1 pb-1 text-xs text-slate-400 border-b border-border/40">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isAllPageSelected}
                onChange={onSelectAll}
                className="w-4 h-4 rounded border-border text-emerald-500 focus:ring-emerald-500/20 cursor-pointer accent-emerald-500"
              />
              <span>{t('assets.selectAll')}</span>
            </label>
            <span className="font-mono text-[11px]">
              {selectedKeys?.size ?? 0} {t('assets.selectedCount')}
            </span>
          </div>
        )}

        {displayedRecords.map((record) => {
          const rowKey = `${record.type}-${record.id}`;
          return (
            <UnifiedInventoryMobileCard
              key={rowKey}
              record={record}
              isSelected={selectedKeys?.has(rowKey)}
              onToggleSelect={onToggleSelect}
              onInspectRecord={onInspectRecord}
              onPreviewImage={handlePreviewImage}
              onRelocateAsset={onRelocateAsset}
              onEditAsset={onEditAsset}
              onDeleteAsset={onDeleteAsset}
              onAdjustConsumable={onAdjustConsumable}
              onIssueConsumable={onIssueConsumable}
            />
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {lightbox.isOpen && (
        <PhotoLightboxModal
          isOpen={lightbox.isOpen}
          onClose={() => setLightbox((prev) => ({ ...prev, isOpen: false }))}
          imageUrl={lightbox.imageUrl}
          title={lightbox.title}
          subtitle={lightbox.subtitle}
        />
      )}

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
