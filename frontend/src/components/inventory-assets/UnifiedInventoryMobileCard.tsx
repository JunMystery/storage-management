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
  MapPin,
} from 'lucide-react';
import { UnifiedInventoryRecord } from '../../types/unifiedInventory';
import { Asset, Item } from '../../types';
import { useI18n } from '../../i18n/useI18n';

export interface UnifiedInventoryMobileCardProps {
  record: UnifiedInventoryRecord;
  isSelected?: boolean;
  onToggleSelect?: (key: string) => void;
  onInspectRecord: (record: UnifiedInventoryRecord) => void;
  onPreviewImage: (imageUrl: string, title: string, subtitle?: string) => void;
  onRelocateAsset: (asset: Asset) => void;
  onEditAsset: (asset: Asset) => void;
  onDeleteAsset: (asset: Asset) => void;
  onAdjustConsumable: (item: Item) => void;
  onIssueConsumable: (item: Item) => void;
}

export const UnifiedInventoryMobileCard: React.FC<UnifiedInventoryMobileCardProps> = ({
  record,
  isSelected = false,
  onToggleSelect,
  onInspectRecord,
  onPreviewImage,
  onRelocateAsset,
  onEditAsset,
  onDeleteAsset,
  onAdjustConsumable,
  onIssueConsumable,
}) => {
  const { t } = useI18n();
  const [imgError, setImgError] = useState(false);
  const isAsset = record.type === 'asset';
  const rowKey = `${record.type}-${record.id}`;

  return (
    <div
      onClick={() => onInspectRecord(record)}
      className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2.5 bg-surface hover:bg-surface-elevated/70 shadow-xs ${
        isSelected ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-border'
      }`}
    >
      {/* Header: Checkbox + Thumbnail + Title + Status */}
      <div className="flex items-start gap-2.5">
        {onToggleSelect && (
          <div
            onClick={(e) => {
              e.stopPropagation();
              onToggleSelect(rowKey);
            }}
            className="pt-1"
          >
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => {}}
              className="w-4 h-4 rounded border-border text-emerald-500 focus:ring-emerald-500/20 cursor-pointer accent-emerald-500"
            />
          </div>
        )}

        {/* 36x36px Thumbnail */}
        {record.imageUrl && !imgError ? (
          <div
            onClick={(e) => {
              e.stopPropagation();
              onPreviewImage(record.imageUrl!, record.name, record.code);
            }}
            className="relative w-9 h-9 rounded-lg overflow-hidden border border-border/60 bg-surface-elevated shrink-0 cursor-zoom-in group/thumb shadow-xs mt-0.5"
            title={t('photos.viewFull')}
          >
            <img
              src={record.imageUrl}
              alt={record.name}
              className="w-full h-full object-cover transition-transform duration-200 group-hover/thumb:scale-110"
              loading="lazy"
              onError={() => setImgError(true)}
            />
          </div>
        ) : (
          <div className="w-9 h-9 rounded-lg border border-border/60 bg-surface-elevated flex items-center justify-center shrink-0 text-slate-500 shadow-xs mt-0.5">
            {isAsset ? (
              <Server className="w-4 h-4 text-emerald-400/70" />
            ) : (
              <Boxes className="w-4 h-4 text-cyan-400/70" />
            )}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1.5">
            <h4 className="font-semibold text-foreground text-xs leading-tight truncate">
              {record.name}
            </h4>
            <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize bg-surface-elevated text-slate-300 border border-border">
              {record.status.replace('_', ' ')}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-mono mt-0.5">
            <span>{record.code}</span>
            {record.modelOrSubtext && (
              <>
                <span className="text-slate-600">•</span>
                <span className="font-sans truncate text-slate-400">{record.modelOrSubtext}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Meta Row: Type Badge + Location + Identifiers */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/40 text-[11px]">
        <div className="flex items-center gap-2 min-w-0">
          {isAsset ? (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shrink-0">
              <Server className="w-3 h-3" />
              <span>{t('catalog.typeModel')}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0">
              <Boxes className="w-3 h-3" />
              <span>{t('catalog.typePart')}</span>
            </span>
          )}

          <div className="flex items-center gap-1 text-slate-300 truncate">
            <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
            <span className="truncate">{record.locationName || t('assets.unassignedStorage')}</span>
            {record.rackPlacement && (
              <span className="font-mono text-emerald-400/90 text-[10px] shrink-0">
                ({record.rackPlacement})
              </span>
            )}
          </div>
        </div>

        {/* Quantities / Serials */}
        <div className="shrink-0 font-mono">
          {isAsset ? (
            record.identifierOrQuantity.serialNumber ? (
              <span className="px-1.5 py-0.5 bg-surface-elevated rounded border border-border text-slate-200 text-[10px]">
                {record.identifierOrQuantity.serialNumber}
              </span>
            ) : (
              <span className="text-slate-500 italic text-[10px]">{t('common.none')}</span>
            )
          ) : (
            <div className="flex items-center gap-1">
              <span className="font-bold text-foreground text-xs">
                {record.identifierOrQuantity.quantity ?? 0}
              </span>
              <span className="text-slate-400 text-[10px]">
                {record.identifierOrQuantity.unitOfMeasure || t('inventory.pcsUnit')}
              </span>
              {record.identifierOrQuantity.isOutOfStock ? (
                <span className="px-1 py-0.2 rounded text-[9px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                  {t('inventory.outOfStock')}
                </span>
              ) : record.identifierOrQuantity.isLowStock ? (
                <span className="inline-flex items-center gap-0.5 px-1 py-0.2 rounded text-[9px] font-medium bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  <AlertTriangle className="w-2.5 h-2.5" />
                  <span>{t('inventory.lowStock')}</span>
                </span>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons Row */}
      <div
        className="flex items-center justify-end gap-1.5 pt-1.5 border-t border-border/30"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onInspectRecord(record)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-slate-300 bg-surface-elevated hover:text-white transition-colors"
        >
          <Eye className="w-3 h-3" />
          <span>{t('common.actions')}</span>
        </button>

        {isAsset && record.rawAsset ? (
          <>
            <button
              type="button"
              onClick={() => onRelocateAsset(record.rawAsset!)}
              title={t('nav.dispatch')}
              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onEditAsset(record.rawAsset!)}
              title={t('common.edit')}
              className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteAsset(record.rawAsset!)}
              title={t('common.delete')}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </>
        ) : record.rawItem ? (
          <>
            <button
              type="button"
              onClick={() => onAdjustConsumable(record.rawItem!)}
              title={t('inventory.adjustStock')}
              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 transition-colors"
            >
              <Sliders className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onIssueConsumable(record.rawItem!)}
              title={t('inventory.issueParts')}
              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
};
