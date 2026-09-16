import React, { useState } from 'react';
import { Item } from '../../../types';
import { ImageUploadBox } from '../../../components/common/ImageUploadBox';
import { photoApi } from '../../../lib/photoApi';
import { formatStockQty } from '../../../lib/formatUom';
import { useI18n } from '../../../i18n/useI18n';
import { PackagePlus, PackageMinus, ArrowUpDown, Boxes } from 'lucide-react';

interface ItemIdentityCardProps {
  item: Item;
  spoolBreakdown?: string | null;
  onIntakeStock?: (item: Item) => void;
  onIssueStock?: (item: Item) => void;
  onAdjustStock: (item: Item) => void;
}

export const ItemIdentityCard: React.FC<ItemIdentityCardProps> = ({
  item,
  spoolBreakdown,
  onIntakeStock,
  onIssueStock,
  onAdjustStock,
}) => {
  const { t } = useI18n();
  const [imageUrl, setImageUrl] = useState<string | null | undefined>(item.image_url);

  const handleUpload = async (file: File) => {
    const res = await photoApi.uploadItemPhoto(item.id, file);
    setImageUrl(res.image_url);
    item.image_url = res.image_url;
  };

  const handleDelete = async () => {
    await photoApi.deleteItemPhoto(item.id);
    setImageUrl(null);
    item.image_url = undefined;
  };

  return (
    <div className="bg-surface border border-border rounded-2xl p-5 shadow-sm space-y-4">
      {/* Hero Item Identity */}
      <div className="flex items-start space-x-3.5">
        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
          <Boxes className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
            {item.category_path || item.category || 'SKU'}
          </span>
          <h2 className="text-base font-bold text-amber-400 font-mono truncate">{item.sku}</h2>
          <p className="text-xs text-slate-300 font-medium truncate mt-0.5">{item.name}</p>
        </div>
      </div>

      {/* 1:1 Square Photo Section */}
      <div className="w-full max-w-[260px] mx-auto py-1">
        <ImageUploadBox
          imageUrl={imageUrl}
          onUpload={handleUpload}
          onDelete={handleDelete}
          alt={item.name}
        />
      </div>

      <div className="pt-2 border-t border-border/60 space-y-2.5">
        <div className="flex justify-between items-baseline">
          <span className="text-[10px] uppercase font-semibold text-slate-400">{t('inventory.totalUnitsOnHand')}</span>
          <span className="font-mono font-bold text-lg text-emerald-400">
            {formatStockQty(item.total_on_hand)} <span className="text-xs text-slate-400 font-normal">{item.unit_of_measure}</span>
          </span>
        </div>
        {spoolBreakdown && (
          <p className="text-[11px] text-slate-400 font-mono">{spoolBreakdown}</p>
        )}
        <div className="flex justify-between items-baseline border-t border-border/40 pt-2">
          <span className="text-[10px] uppercase font-semibold text-slate-400">{t('inventory.minAlert')}</span>
          <span className="font-mono font-bold text-xs text-amber-400">
            {formatStockQty(item.min_stock_alert)} {item.unit_of_measure}
          </span>
        </div>
      </div>

      <div className="pt-2 border-t border-border/60 space-y-2">
        {onIntakeStock && (
          <button
            onClick={() => onIntakeStock(item)}
            className="w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-950/30 active:scale-98 transition-all cursor-pointer"
          >
            <PackagePlus className="w-4 h-4" />
            <span>{t('modules.inventory.intakeStock')}</span>
          </button>
        )}
        {onIssueStock && (
          <button
            onClick={() => onIssueStock(item)}
            disabled={item.total_on_hand <= 0}
            className="w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-md shadow-amber-950/30 active:scale-98 transition-all disabled:opacity-40 cursor-pointer"
          >
            <PackageMinus className="w-4 h-4" />
            <span>{t('modules.inventory.issueParts')}</span>
          </button>
        )}
        <button
          onClick={() => onAdjustStock(item)}
          className="w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-xl bg-surface-elevated hover:bg-surface text-foreground border border-border text-xs font-semibold shadow-sm active:scale-98 transition-all cursor-pointer"
        >
          <ArrowUpDown className="w-4 h-4 text-emerald-400" />
          <span>{t('modules.inventory.adjustStock')}</span>
        </button>
      </div>
    </div>
  );
};
