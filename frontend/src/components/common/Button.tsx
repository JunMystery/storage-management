import React from 'react';
import { uiStyles, ButtonOptions } from '../../theme';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, ButtonOptions {
  icon?: React.ReactNode;
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'sm',
  fullWidth = false,
  disabled = false,
  loading = false,
  icon,
  className = '',
  ...props
}) => {
  return (
    <button
      disabled={disabled || loading}
      className={`${uiStyles.button({ variant, size, fullWidth, disabled: disabled || loading })} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : icon}
      {children && <span>{children}</span>}
    </button>
  );
};
