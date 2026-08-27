import React from 'react';

interface DialogSectionHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
}

export const DialogSectionHeader: React.FC<DialogSectionHeaderProps> = ({
  title,
  subtitle,
  icon,
  badge,
}) => {
  return (
    <div className="flex items-center justify-between pb-2 border-b border-border/80 mb-3">
      <div className="flex items-center space-x-2 min-w-0">
        {icon && <span className="text-emerald-400 shrink-0">{icon}</span>}
        <div className="truncate">
          <h4 className="text-xs font-bold text-foreground tracking-wide truncate uppercase tracking-wider text-[10px]">
            {title}
          </h4>
          {subtitle && <p className="text-[10px] text-slate-400 truncate">{subtitle}</p>}
        </div>
      </div>
      {badge && <div className="shrink-0 ml-2">{badge}</div>}
    </div>
  );
};
