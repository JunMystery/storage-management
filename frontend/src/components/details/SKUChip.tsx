import React from 'react';
import { Layers } from 'lucide-react';
import { Item } from '../../types';
import { useEntityDetail } from './useEntityDetail';
import { useI18n } from '../../i18n/useI18n';

interface SKUChipProps {
  itemOrSku: Item | string;
  className?: string;
}

export const SKUChip: React.FC<SKUChipProps> = ({ itemOrSku, className = '' }) => {
  const { openItemDetail } = useEntityDetail();
  const { t } = useI18n();
  const sku = typeof itemOrSku === 'string' ? itemOrSku : itemOrSku.sku;

  if (!sku) return <span className="text-slate-500">-</span>;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        openItemDetail(itemOrSku);
      }}
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-mono text-xs font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:border-amber-500/50 transition-all cursor-pointer select-none group ${className}`}
      title={t('assets.inspect')}
    >
      <Layers className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform shrink-0" />
      <span className="truncate">{sku}</span>
    </button>
  );
};
