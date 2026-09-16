import React from 'react';
import { ColorVariant, colorTokens } from '../../theme';

interface MetricStatCardProps {
  label: string;
  value: React.ReactNode;
  unit?: string;
  icon?: React.ReactNode;
  variant?: ColorVariant;
  subtext?: string;
  className?: string;
}

export const MetricStatCard: React.FC<MetricStatCardProps> = ({
  label,
  value,
  unit,
  icon,
  variant = 'slate',
  subtext,
  className = '',
}) => {
  const v = colorTokens.variant[variant] || colorTokens.variant.slate;

  const glowMap: Record<string, string> = {
    emerald: 'hover:shadow-emerald-950/40 hover:border-emerald-500/40',
    sky: 'hover:shadow-sky-950/40 hover:border-sky-500/40',
    amber: 'hover:shadow-amber-950/40 hover:border-amber-500/40',
    purple: 'hover:shadow-purple-950/40 hover:border-purple-500/40',
    rose: 'hover:shadow-rose-950/40 hover:border-rose-500/40',
    slate: 'hover:shadow-slate-900/40 hover:border-slate-600',
  };

  const glowClass = glowMap[variant] || glowMap.slate;

  return (
    <div
      className={`p-4 rounded-xl border bg-gradient-to-b from-surface-elevated/80 to-surface/90 backdrop-blur-sm shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-default flex flex-col justify-between group relative overflow-hidden ${v.border} ${glowClass} ${className}`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider block truncate">
          {label}
        </span>
        {icon && (
          <div className="p-1.5 rounded-lg bg-surface-elevated border border-border/40 text-slate-400 group-hover:scale-110 transition-all duration-200">
            {icon}
          </div>
        )}
      </div>
      <div>
        <div className="flex items-baseline space-x-1.5">
          <span className={`font-mono font-bold text-2xl tracking-tight ${v.text}`}>{value}</span>
          {unit && <span className="text-xs text-slate-400 font-sans font-medium">{unit}</span>}
        </div>
        {subtext && <p className="text-[11px] text-slate-400 mt-1 truncate font-medium">{subtext}</p>}
      </div>
    </div>
  );
};
