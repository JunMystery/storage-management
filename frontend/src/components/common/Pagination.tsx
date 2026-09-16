import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
}) => {
  const { t } = useI18n();

  if (totalItems === 0) return null;

  // Build page numbers list with ellipsis
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-surface-elevated/40 border-t border-border/80 text-xs text-slate-400 select-none backdrop-blur-sm">
      {/* Left Item Counter */}
      <div className="flex items-center space-x-2">
        <span className="text-slate-400">
          {t('common.showing')}{' '}
          <span className="font-mono font-bold text-foreground">{startIndex + 1}</span>-
          <span className="font-mono font-bold text-foreground">{endIndex}</span> {t('common.of')}{' '}
          <span className="font-mono font-bold text-emerald-400">{totalItems}</span> {t('common.records')}
        </span>

        {onPageSizeChange && (
          <div className="hidden md:flex items-center space-x-2 ml-3 pl-3 border-l border-border/80">
            <span className="text-[11px] text-slate-500 whitespace-nowrap">{t('common.perPage')}:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="bg-surface border border-border rounded-lg px-2 py-1 text-xs text-foreground focus:outline-none focus:border-emerald-500 font-mono"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-1.5">
        {/* Previous Button */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="p-1.5 rounded-xl border border-border/80 text-slate-400 hover:text-foreground hover:bg-surface-elevated hover:border-emerald-500/40 disabled:opacity-25 disabled:pointer-events-none transition-all active:scale-95 shadow-sm"
          title={t('common.previous')}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Page numbers */}
        <div className="flex items-center space-x-1">
          {getPageNumbers().map((p, idx) =>
            p === '...' ? (
              <span key={`ellipsis-${idx}`} className="px-2 py-1 text-slate-600 font-mono text-xs">
                ...
              </span>
            ) : (
              <button
                key={`page-${p}`}
                onClick={() => onPageChange(Number(p))}
                className={`min-w-7 h-7 px-2 flex items-center justify-center rounded-xl text-xs font-mono font-semibold transition-all duration-150 active:scale-90 ${
                  currentPage === p
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20 ring-1 ring-emerald-400/50 scale-105'
                    : 'text-slate-400 hover:text-foreground hover:bg-surface-elevated border border-border/70 hover:border-emerald-500/30'
                }`}
              >
                {p}
              </button>
            )
          )}
        </div>

        {/* Next Button */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="p-1.5 rounded-xl border border-border/80 text-slate-400 hover:text-foreground hover:bg-surface-elevated hover:border-emerald-500/40 disabled:opacity-25 disabled:pointer-events-none transition-all active:scale-95 shadow-sm"
          title={t('common.next')}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
