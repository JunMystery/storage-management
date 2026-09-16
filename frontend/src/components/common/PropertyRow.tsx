import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface PropertyRowProps {
  label: string;
  value?: React.ReactNode;
  icon?: React.ReactNode;
  isMono?: boolean;
  copyable?: boolean;
  rawCopyValue?: string;
  className?: string;
}

export const PropertyRow: React.FC<PropertyRowProps> = ({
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
    <div
      className={`flex items-center justify-between py-2.5 px-3 border-b border-border/40 hover:bg-surface-elevated/40 transition-colors group ${className}`}
    >
      <div className="flex items-center space-x-2 min-w-0 pr-4">
        {icon && <span className="text-slate-500 group-hover:text-emerald-400 transition-colors shrink-0">{icon}</span>}
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider truncate">
          {label}
        </span>
      </div>

      <div className="flex items-center space-x-2 text-right min-w-0">
        <div className={`text-xs text-foreground truncate ${isMono ? 'font-mono font-bold' : 'font-medium'}`}>
          {value !== undefined && value !== null && value !== '' ? (
            value
          ) : (
            <span className="text-slate-500 font-sans italic font-normal">{t('common.notSpecified')}</span>
          )}
        </div>
        {copyable && value && (
          <button
            onClick={handleCopy}
            className="text-slate-500 hover:text-emerald-400 active:scale-75 transition-all p-1 rounded hover:bg-surface shrink-0"
            title={t('common.copyToClipboard')}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>
    </div>
  );
};

interface PropertyGroupProps {
  title: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const PropertyGroup: React.FC<PropertyGroupProps> = ({
  title,
  icon,
  badge,
  children,
  className = '',
}) => {
  return (
    <div className={`bg-surface border border-border rounded-2xl overflow-hidden shadow-sm ${className}`}>
      <div className="p-4 border-b border-border/80 bg-surface-elevated/30 flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          {icon && <span className="text-emerald-400">{icon}</span>}
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">{title}</h3>
        </div>
        {badge && <div>{badge}</div>}
      </div>
      <div className="divide-y divide-border/20">{children}</div>
    </div>
  );
};
