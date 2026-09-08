import React from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
  isCurrent?: boolean;
}

interface ViewHeaderBreadcrumbsProps {
  breadcrumbs: BreadcrumbItem[];
  onBack: () => void;
  backLabel?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}

export const ViewHeaderBreadcrumbs: React.FC<ViewHeaderBreadcrumbsProps> = ({
  breadcrumbs,
  onBack,
  backLabel = 'Back',
  badge,
  actions,
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-surface/80 border border-border rounded-2xl p-3.5 sm:p-4 shadow-md backdrop-blur-md">
      <div className="flex items-center space-x-3 min-w-0 flex-wrap sm:flex-nowrap gap-y-2">
        <button
          onClick={onBack}
          className="p-2 rounded-xl bg-surface-elevated border border-border hover:border-emerald-500/50 hover:bg-emerald-500/10 text-slate-300 hover:text-emerald-400 active:scale-95 transition-all shadow-sm flex items-center gap-1.5 text-xs font-semibold shrink-0 cursor-pointer"
          title={backLabel}
        >
          <ArrowLeft className="w-4 h-4 text-emerald-400" />
          <span className="hidden sm:inline font-sans">{backLabel}</span>
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center space-x-1.5 text-xs min-w-0 overflow-x-auto py-0.5">
          {breadcrumbs.map((item, index) => {
            const isLast = index === breadcrumbs.length - 1 || item.isCurrent;
            return (
              <React.Fragment key={index}>
                {index > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />}
                {isLast ? (
                  <span className="font-bold text-foreground font-mono truncate max-w-[200px] sm:max-w-[320px] px-2 py-0.5 rounded-lg bg-surface-elevated/70 border border-border/40">
                    {item.label}
                  </span>
                ) : item.onClick ? (
                  <button
                    onClick={item.onClick}
                    className="text-slate-400 hover:text-emerald-400 hover:underline transition-colors truncate max-w-[160px] font-medium"
                  >
                    {item.label}
                  </button>
                ) : (
                  <span className="text-slate-400 truncate max-w-[160px] font-medium">{item.label}</span>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {badge && <div className="shrink-0 animate-fade-in">{badge}</div>}
      </div>

      {actions && <div className="flex items-center space-x-2 shrink-0 flex-wrap gap-y-2">{actions}</div>}
    </div>
  );
};
