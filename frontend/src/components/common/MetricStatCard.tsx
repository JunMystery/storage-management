import React from 'react';
import { ColorVariant, colorTokens } from '../../theme';

interface MetricStatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: React.ReactNode;
  variant?: ColorVariant;
  subtext?: string;
}

export const MetricStatCard: React.FC<MetricStatCardProps> = ({
  label,
  value,
  unit,
  icon,
  variant = 'slate',
  subtext,
}) => {
  const v = colorTokens.variant[variant];
  const variantClass = `${v.bg} ${v.text} ${v.border}`;

  return (
    <div className={`p-4 rounded-xl border shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-default flex flex-col justify-between ${variantClass}`}>
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">{label}</span>
        {icon && <div className="text-slate-400 group-hover:scale-110 transition-transform">{icon}</div>}
      </div>
      <div>
        <div className="flex items-baseline space-x-1.5">
          <span className="font-mono font-bold text-2xl text-foreground">{value}</span>
          {unit && <span className="text-xs text-slate-400 font-sans">{unit}</span>}
        </div>
        {subtext && <p className="text-[11px] text-slate-400 mt-1 truncate">{subtext}</p>}
      </div>
    </div>
  );
};
