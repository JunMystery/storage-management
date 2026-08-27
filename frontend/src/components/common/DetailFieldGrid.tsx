import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface DetailFieldItemProps {
  label: string;
  value?: React.ReactNode;
  isMono?: boolean;
  copyable?: boolean;
  rawCopyValue?: string;
  className?: string;
}

export const DetailFieldItem: React.FC<DetailFieldItemProps> = ({
  label,
  value,
  isMono = false,
  copyable = false,
  rawCopyValue,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const textToCopy = rawCopyValue || (typeof value === 'string' ? value : '');
    if (textToCopy) {
      navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className={'p-3 rounded-xl bg-surface-elevated/60 border border-border/60 hover:border-border transition-all duration-200 ' + className}>
      <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block mb-1">
        {label}
      </span>
      <div className="flex items-center justify-between gap-2 min-h-[22px]">
        <div className={'text-xs text-foreground ' + (isMono ? 'font-mono' : '') + ' truncate font-medium'}>
          {value !== undefined && value !== null && value !== '' ? (
            value
          ) : (
            <span className="text-slate-500 font-sans italic">Not specified</span>
          )}
        </div>
        {copyable && value && (
          <button
            onClick={handleCopy}
            className="text-slate-400 hover:text-emerald-400 active:scale-80 transition-all p-1 rounded-lg hover:bg-surface"
            title="Copy to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>
    </div>
  );
};

interface DetailFieldGridProps {
  children: React.ReactNode;
  columns?: 2 | 3 | 4;
  className?: string;
}

export const DetailFieldGrid: React.FC<DetailFieldGridProps> = ({
  children,
  columns = 3,
  className = '',
}) => {
  const colClass = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  }[columns];

  return <div className={`grid ${colClass} gap-3 ${className}`}>{children}</div>;
};
