import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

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
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-2.5 bg-surface-elevated/40 border-t border-border text-xs text-slate-400 select-none">
      {/* Left Item Counter */}
      <div className="flex items-center space-x-2">
        <span>
          Showing <span className="font-mono font-semibold text-white">{startIndex + 1}</span>-
          <span className="font-mono font-semibold text-white">{endIndex}</span> of{' '}
          <span className="font-mono font-semibold text-emerald-400">{totalItems}</span> records
        </span>

        {onPageSizeChange && (
          <div className="hidden md:flex items-center space-x-1 ml-3 pl-3 border-l border-slate-700">
            <span className="text-[11px] text-slate-500">Per page:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="bg-slate-800 border border-slate-700 rounded-md px-1.5 py-0.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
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

      {/* Right Page Controls */}
      <div className="flex items-center space-x-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="p-1.5 rounded-lg border border-border bg-surface hover:bg-surface-elevated text-slate-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition"
          title="Previous Page"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        {getPageNumbers().map((p, idx) => {
          if (p === '...') {
            return (
              <span key={`ellipsis-${idx}`} className="px-2 py-1 text-slate-500">
                ...
              </span>
            );
          }
          const isCurrent = p === currentPage;
          return (
            <button
              key={p}
              onClick={() => onPageChange(Number(p))}
              className={`w-7 h-7 rounded-lg text-xs font-mono font-semibold transition ${
                isCurrent
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'border border-border bg-surface hover:bg-surface-elevated text-slate-300 hover:text-white'
              }`}
            >
              {p}
            </button>
          );
        })}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="p-1.5 rounded-lg border border-border bg-surface hover:bg-surface-elevated text-slate-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition"
          title="Next Page"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
