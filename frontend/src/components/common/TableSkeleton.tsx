import React from 'react';

interface TableSkeletonProps {
  columns: number;
  rows?: number;
  showCheckbox?: boolean;
}

const WIDTH_PATTERNS = ['w-3/4', 'w-1/2', 'w-4/5', 'w-2/3', 'w-3/5'];

export const TableSkeleton: React.FC<TableSkeletonProps> = ({
  columns,
  rows = 6,
  showCheckbox = false,
}) => {
  return (
    <>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <tr
          key={`skel-row-${rIdx}`}
          className="border-b border-border/50 animate-pulse bg-surface/30"
          style={{ animationDelay: `${rIdx * 75}ms` }}
        >
          {showCheckbox && (
            <td className="py-3.5 px-3 text-center w-8">
              <div className="w-4 h-4 rounded bg-surface-elevated/70 mx-auto" />
            </td>
          )}
          {Array.from({ length: columns }).map((_, cIdx) => {
            const widthClass = WIDTH_PATTERNS[(rIdx + cIdx) % WIDTH_PATTERNS.length];
            return (
              <td key={`skel-cell-${rIdx}-${cIdx}`} className="py-3.5 px-4">
                <div
                  className={`h-3.5 rounded bg-surface-elevated/80 ${widthClass} ${
                    cIdx === columns - 1 ? 'ml-auto' : ''
                  }`}
                />
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
};
