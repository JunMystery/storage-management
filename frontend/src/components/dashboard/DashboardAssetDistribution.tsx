import React from 'react';
import { Asset, AssetStatus } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { useAppNavigation } from '../../context/NavigationContext';
import { Server, ArrowUpRight } from 'lucide-react';

interface DashboardAssetDistributionProps {
  assets: Asset[];
}

export const DashboardAssetDistribution: React.FC<DashboardAssetDistributionProps> = ({ assets }) => {
  const { t } = useI18n();
  const { navigateToView } = useAppNavigation();

  const total = assets.length;
  const deployed = assets.filter((a) => a.status === 'deployed').length;
  const inStock = assets.filter((a) => a.status === 'in_stock').length;
  const inRepair = assets.filter((a) => a.status === 'in_repair').length;
  const reserved = assets.filter((a) => a.status === 'reserved').length;
  const decommissioned = assets.filter((a) => a.status === 'decommissioned' || a.status === 'disposed').length;

  const getPct = (val: number) => (total > 0 ? ((val / total) * 100).toFixed(1) : '0.0');

  const segments: {
    status: AssetStatus;
    label: string;
    count: number;
    pct: string;
    bgClass: string;
    dotClass: string;
  }[] = [
    {
      status: 'deployed',
      label: t('assets.deployed'),
      count: deployed,
      pct: getPct(deployed),
      bgClass: 'bg-emerald-500',
      dotClass: 'bg-emerald-400',
    },
    {
      status: 'in_stock',
      label: t('assets.inStock'),
      count: inStock,
      pct: getPct(inStock),
      bgClass: 'bg-purple-500',
      dotClass: 'bg-purple-400',
    },
    {
      status: 'reserved',
      label: t('assets.reserved'),
      count: reserved,
      pct: getPct(reserved),
      bgClass: 'bg-sky-500',
      dotClass: 'bg-sky-400',
    },
    {
      status: 'in_repair',
      label: t('assets.inRepair'),
      count: inRepair,
      pct: getPct(inRepair),
      bgClass: 'bg-amber-500',
      dotClass: 'bg-amber-400',
    },
    {
      status: 'decommissioned',
      label: t('assets.decommissioned'),
      count: decommissioned,
      pct: getPct(decommissioned),
      bgClass: 'bg-rose-500',
      dotClass: 'bg-rose-400',
    },
  ];

  return (
    <div className="bg-surface rounded-2xl border border-border p-4 shadow-sm space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <Server className="w-4 h-4 text-emerald-400" />
          <h3 className="font-bold text-foreground tracking-wide text-sm">{t('dashboard.assetDistribution')}</h3>
          <span className="text-xs font-mono text-slate-400">({total} {t('assets.title').toLowerCase()})</span>
        </div>

        <button
          type="button"
          onClick={() => navigateToView('assets')}
          className="text-xs font-semibold text-slate-400 hover:text-foreground flex items-center gap-1 self-end sm:self-auto transition"
        >
          <span>{t('dashboard.filterLifecycle')}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Multi-segment stacked progress bar */}
      <div className="h-2.5 w-full bg-surface-elevated rounded-full overflow-hidden flex border border-border/40">
        {segments.map((seg) => {
          const widthVal = parseFloat(seg.pct);
          if (widthVal <= 0) return null;
          return (
            <div
              key={seg.status}
              className={`${seg.bgClass} h-full transition-all duration-500`}
              style={{ width: `${widthVal}%` }}
              title={`${seg.label}: ${seg.count} (${seg.pct}%)`}
            />
          );
        })}
      </div>

      {/* Inline status pills */}
      <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs">
        {segments.map((seg) => (
          <div
            key={seg.status}
            onClick={() => navigateToView('assets', { assetFilters: { status: seg.status } })}
            className="flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition group"
          >
            <span className={`w-2 h-2 rounded-full ${seg.dotClass}`} />
            <span className="text-slate-400 group-hover:text-foreground text-[11px]">{seg.label}:</span>
            <span className="font-mono font-bold text-foreground text-[11px]">{seg.count}</span>
            <span className="text-[10px] text-slate-500 font-mono">({seg.pct}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
};
