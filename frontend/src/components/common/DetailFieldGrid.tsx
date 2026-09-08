import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface DetailFieldItemProps {
  label: string;
  value?: React.ReactNode;
  icon?: React.ReactNode;
  isMono?: boolean;
  copyable?: boolean;
  rawCopyValue?: string;
  className?: string;
}

export const DetailFieldItem: React.FC<DetailFieldItemProps> = ({
  label,
  value,
  icon,
  isMono = false,
  copyable = false,
  rawCopyValue,
  className = '',
}) => {
  const { t } = useI18n();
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
    <div className={'p-3.5 rounded-xl bg-surface-elevated/40 border border-border/60 hover:border-emerald-500/30 hover:bg-surface-elevated/70 transition-all duration-200 group ' + className}>
      <div className="flex items-center justify-between gap-1.5 mb-1.5">
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
          {icon && <span className="text-slate-500 group-hover:text-emerald-400 transition-colors">{icon}</span>}
          <span>{label}</span>
        </span>
        {copyable && value && (
          <button
            onClick={handleCopy}
            className="text-slate-500 hover:text-emerald-400 active:scale-80 transition-all p-1 rounded-md hover:bg-surface"
            title={t('common.copyToClipboard')}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 min-h-[22px]">
        <div className={'text-xs text-foreground ' + (isMono ? 'font-mono font-bold' : 'font-medium') + ' truncate'}>
          {value !== undefined && value !== null && value !== '' ? (
            value
          ) : (
            <span className="text-slate-500 font-sans italic">{t('common.notSpecified')}</span>
          )}
        </div>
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
