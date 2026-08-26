import { ColorVariant, colorTokens } from './colors';
import { transitions } from './animations';

export interface ButtonOptions {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'elevated' | 'sky';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
}

export interface CardOptions {
  variant?: 'surface' | 'elevated' | 'glass';
  interactive?: boolean;
  padded?: boolean;
}

export const uiStyles = {
  button: (opts: ButtonOptions = {}) => {
    const { variant = 'primary', size = 'sm', fullWidth = false, disabled = false } = opts;
    
    const sizeMap = {
      xs: 'px-2.5 py-1 text-[11px] rounded-lg gap-1.5',
      sm: 'px-3.5 py-1.5 text-xs rounded-xl gap-2',
      md: 'px-4 py-2 text-xs rounded-xl gap-2 font-semibold',
      lg: 'px-5 py-2.5 text-sm rounded-xl gap-2.5 font-bold',
    };

    const variantMap = {
      primary: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30 border border-emerald-500/20',
      secondary: 'bg-surface-elevated hover:bg-slate-700 text-slate-200 border border-border hover:border-slate-500',
      elevated: 'bg-surface hover:bg-surface-elevated text-slate-300 hover:text-white border border-border',
      sky: 'bg-sky-600 hover:bg-sky-500 text-white shadow-md border border-sky-500/20',
      danger: 'bg-rose-600 hover:bg-rose-500 text-white shadow-md border border-rose-500/20',
      ghost: 'text-slate-400 hover:text-white hover:bg-surface-elevated',
    };

    return `inline-flex items-center justify-center ${sizeMap[size]} ${variantMap[variant]} ${transitions.fast} ${
      fullWidth ? 'w-full' : ''
    } ${disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : 'cursor-pointer'}`;
  },

  card: (opts: CardOptions = {}) => {
    const { variant = 'surface', interactive = false, padded = true } = opts;
    const base = 'rounded-xl border border-border shadow-sm';
    const bg = variant === 'elevated' ? 'bg-surface-elevated' : variant === 'glass' ? 'bg-surface/90 backdrop-blur-md' : 'bg-surface';
    const pad = padded ? 'p-5' : '';
    const hover = interactive ? `hover:border-slate-500 hover:shadow-md ${transitions.fast} cursor-pointer` : '';
    return `${base} ${bg} ${pad} ${hover}`;
  },

  input: (opts: { hasError?: boolean; isMono?: boolean; size?: 'sm' | 'md' } = {}) => {
    const { hasError = false, isMono = false, size = 'sm' } = opts;
    const pad = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-sm';
    const border = hasError
      ? 'border-rose-500 focus:border-rose-400'
      : 'border-border focus:border-emerald-500';
    return `w-full bg-surface-elevated ${border} rounded-lg ${pad} text-white placeholder-slate-500 focus:outline-none ${
      isMono ? 'font-mono' : ''
    } ${transitions.fast}`;
  },

  select: (opts: { size?: 'sm' | 'md' } = {}) => {
    const { size = 'sm' } = opts;
    const pad = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-sm';
    return `bg-surface-elevated border border-border rounded-lg ${pad} text-white focus:outline-none focus:border-emerald-500 ${transitions.fast} cursor-pointer`;
  },

  badge: (variant: ColorVariant = 'slate', size: 'sm' | 'md' = 'md') => {
    const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]';
    const v = colorTokens.variant[variant];
    return `inline-flex items-center gap-1.5 rounded-full border font-medium uppercase tracking-wider ${sizeClasses} ${v.bg} ${v.text} ${v.border}`;
  },

  table: {
    container: 'bg-surface border border-border rounded-xl shadow-lg overflow-hidden',
    header: 'bg-surface-elevated/80 text-slate-400 uppercase text-[10px] tracking-wider font-semibold border-b border-border',
    headerCell: 'px-4 py-3 text-left',
    row: `hover:bg-surface-elevated/60 ${transitions.fast} cursor-pointer group`,
    cell: 'px-4 py-3 text-xs text-slate-200',
  },
};
