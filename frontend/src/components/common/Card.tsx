import React from 'react';
import { uiStyles, CardOptions } from '../../theme';

interface CardProps extends React.HTMLAttributes<HTMLDivElement>, CardOptions {
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  children,
  title,
  subtitle,
  icon,
  actions,
  variant = 'surface',
  interactive = false,
  padded = true,
  className = '',
  ...props
}) => {
  return (
    <div className={`${uiStyles.card({ variant, interactive, padded })} ${className}`} {...props}>
      {(title || icon || actions) && (
        <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
          <div className="flex items-center space-x-2">
            {icon}
            <div>
              {title && <h3 className="text-sm font-semibold text-white">{title}</h3>}
              {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex items-center space-x-2">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
};
