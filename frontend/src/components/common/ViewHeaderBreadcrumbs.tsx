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
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border mb-6">
      <div className="flex items-center space-x-3 min-w-0">
        <button
          onClick={onBack}
          className="p-2 rounded-xl bg-surface border border-border hover:border-emerald-500/40 hover:bg-surface-elevated text-slate-300 hover:text-white transition-all shadow-sm flex items-center gap-1.5 text-xs font-semibold shrink-0"
          title={backLabel}
        >
          <ArrowLeft className="w-4 h-4 text-emerald-400" />
          <span className="hidden sm:inline">{backLabel}</span>
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center space-x-1.5 text-xs min-w-0 overflow-x-auto py-1">
          {breadcrumbs.map((item, index) => {
            const isLast = index === breadcrumbs.length - 1 || item.isCurrent;
            return (
              <React.Fragment key={index}>
                {index > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />}
                {isLast ? (
                  <span className="font-semibold text-white truncate font-mono max-w-[200px] sm:max-w-[300px]">
                    {item.label}
                  </span>
                ) : item.onClick ? (
                  <button
                    onClick={item.onClick}
                    className="text-slate-400 hover:text-emerald-400 transition-colors truncate max-w-[150px]"
                  >
                    {item.label}
                  </button>
                ) : (
                  <span className="text-slate-400 truncate max-w-[150px]">{item.label}</span>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {badge && <div className="shrink-0">{badge}</div>}
      </div>

      {actions && <div className="flex items-center space-x-2.5 shrink-0">{actions}</div>}
    </div>
  );
};
