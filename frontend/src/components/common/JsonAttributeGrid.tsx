import React from 'react';

export interface JsonAttributeGridProps {
  data?: string | Record<string, any> | null;
  excludeKeys?: string[];
  emptyMessage?: string;
  className?: string;
  columns?: '1' | '2' | '3';
}

function parseData(data: string | Record<string, any> | null | undefined): Record<string, any> | string | null {
  if (!data) return null;
  if (typeof data === 'object') return data;
  if (typeof data === 'string') {
    const trimmed = data.trim();
    if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
      try {
        return JSON.parse(trimmed);
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  }
  return null;
}

function formatValue(val: any): string {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (Array.isArray(val)) return val.map((v) => (typeof v === 'object' ? JSON.stringify(v) : String(v))).join(', ');
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

export const JsonAttributeGrid: React.FC<JsonAttributeGridProps> = ({
  data,
  excludeKeys = [],
  emptyMessage,
  className = '',
  columns = '2',
}) => {
  const parsed = parseData(data);
  if (!parsed) {
    if (emptyMessage) {
      return <p className="text-xs text-slate-500 italic py-1">{emptyMessage}</p>;
    }
    return null;
  }

  if (typeof parsed === 'string') {
    return (
      <div className={`p-3 bg-surface rounded-xl border border-border text-xs text-slate-300 whitespace-pre-wrap leading-relaxed ${className}`}>
        {parsed}
      </div>
    );
  }

  const excluded = new Set(excludeKeys.map((k) => k.trim().toLowerCase()));
  const entries = Object.entries(parsed).filter(([k]) => !excluded.has(k.trim().toLowerCase()));

  if (entries.length === 0) {
    if (emptyMessage) {
      return <p className="text-xs text-slate-500 italic py-1">{emptyMessage}</p>;
    }
    return null;
  }

  const colClass = columns === '1' ? 'grid-cols-1' : columns === '3' ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2';

  return (
    <div className={`grid ${colClass} gap-2 ${className}`}>
      {entries.map(([key, val]) => (
        <div key={key} className="p-2.5 bg-surface rounded-xl border border-border/80 flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block truncate" title={key}>
            {key.replace(/_/g, ' ')}
          </span>
          <span className="text-xs font-semibold text-foreground mt-1 break-words">
            {formatValue(val)}
          </span>
        </div>
      ))}
    </div>
  );
};
