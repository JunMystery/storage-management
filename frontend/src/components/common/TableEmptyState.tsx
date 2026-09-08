import React from 'react';
import { Inbox } from 'lucide-react';

interface TableEmptyStateProps {
  colSpan: number;
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const TableEmptyState: React.FC<TableEmptyStateProps> = ({
  colSpan,
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <tr>
      <td colSpan={colSpan} className="py-14 px-4 text-center">
        <div className="max-w-md mx-auto flex flex-col items-center justify-center animate-fade-in space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500/20 via-surface-elevated to-surface border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/5">
            {icon || <Inbox className="w-6 h-6" />}
          </div>
          <div>
            <h4 className="text-sm font-bold text-foreground tracking-wide">{title}</h4>
            {description && (
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                {description}
              </p>
            )}
          </div>
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-900/20 transition active:scale-95"
            >
              {actionLabel}
            </button>
          )}
        </div>
      </td>
    </tr>
  );
};
