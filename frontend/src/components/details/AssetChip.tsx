import React from 'react';
import { Package } from 'lucide-react';
import { Asset } from '../../types';
import { useEntityDetail } from './useEntityDetail';
import { useI18n } from '../../i18n/useI18n';

interface AssetChipProps {
  assetOrTag: Asset | string;
  className?: string;
}

export const AssetChip: React.FC<AssetChipProps> = ({ assetOrTag, className = '' }) => {
  const { openAssetDetail } = useEntityDetail();
  const { t } = useI18n();
  const tag = typeof assetOrTag === 'string' ? assetOrTag : assetOrTag.asset_tag;

  if (!tag) return <span className="text-slate-500">-</span>;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        openAssetDetail(assetOrTag);
      }}
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-mono text-xs font-semibold bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/30 hover:border-sky-500/50 transition-all cursor-pointer select-none group ${className}`}
      title={t('assets.inspect')}
    >
      <Package className="w-3.5 h-3.5 text-sky-400 group-hover:scale-110 transition-transform shrink-0" />
      <span className="truncate">{tag}</span>
    </button>
  );
};
