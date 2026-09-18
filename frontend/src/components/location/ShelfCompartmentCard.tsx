import React from 'react';
import { Box } from 'lucide-react';
import { Location, Asset } from '../../types';
import { useI18n } from '../../i18n/useI18n';

interface ShelfCompartmentCardProps {
  comp: Location;
  compAssets: Asset[];
  capDisplay: string | number;
  cap: number;
  onSelectLocation: (loc: Location) => void;
  onSelectAsset?: (asset: Asset) => void;
  onEditCap: (loc: Location) => void;
}

export const ShelfCompartmentCard: React.FC<ShelfCompartmentCardProps> = ({
  comp,
  compAssets,
  capDisplay,
  cap,
  onSelectLocation,
  onSelectAsset,
  onEditCap,
}) => {
  const { t } = useI18n();
  const isFull = cap > 0 && compAssets.length >= cap;
  const isNearFull = cap > 0 && compAssets.length >= cap * 0.8 && !isFull;

  return (
    <div
      onClick={() => onSelectLocation(comp)}
      className={`bg-surface/90 hover:bg-surface-elevated border rounded-xl p-2.5 transition cursor-pointer group flex flex-col justify-between min-h-[90px] shadow-sm ${
        isFull
          ? 'border-rose-500/50 hover:border-rose-400'
          : 'border-slate-700 hover:border-purple-500/50'
      }`}
    >
      <div className="flex items-start justify-between gap-1">
        <div>
          <span className="text-xs font-semibold text-foreground group-hover:text-purple-400 block transition truncate">
            {comp.name}
          </span>
          <span className="text-[10px] text-slate-400 font-mono block">
            {comp.code}
          </span>
        </div>
        <span
          className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${
            isFull
              ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
              : isNearFull
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              : 'bg-purple-500/10 text-purple-400 border-purple-500/30'
          }`}
        >
          {compAssets.length}{cap > 0 ? `/${cap}` : ''}
        </span>
      </div>

      {/* Items preview pills */}
      <div className="my-1.5 space-y-1 max-h-12 overflow-hidden">
        {compAssets.slice(0, 2).map((a) => (
          <div
            key={a.id}
            onClick={(e) => {
              e.stopPropagation();
              onSelectAsset?.(a);
            }}
            className="text-[10px] bg-surface-elevated px-1.5 py-0.5 rounded text-slate-300 truncate hover:text-white flex items-center gap-1 border border-border"
          >
            <Box className="w-2.5 h-2.5 text-emerald-400 flex-shrink-0" />
            <span className="truncate">{a.model_name || a.asset_tag}</span>
          </div>
        ))}
        {compAssets.length > 2 && (
          <span className="text-[9px] text-slate-500 font-mono block">
            +{compAssets.length - 2} more
          </span>
        )}
      </div>

      <div className="pt-1 border-t border-border/50 flex items-center justify-between text-[10px] text-slate-400 font-mono">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEditCap(comp);
          }}
          className="hover:text-emerald-400 underline decoration-dotted transition"
          title={t('locations.editCap')}
        >
          Cap: {capDisplay}
        </button>
        <span className="group-hover:text-purple-300 transition text-[9px] font-sans">
          Select &rarr;
        </span>
      </div>
    </div>
  );
};
