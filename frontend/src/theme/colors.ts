export type ColorVariant = 'emerald' | 'amber' | 'sky' | 'rose' | 'indigo' | 'cyan' | 'slate';

export const colorTokens = {
  bg: {
    base: '#090D16',
    surface: '#111827',
    surfaceElevated: '#1F2937',
    surfaceActive: '#374151',
  },
  border: {
    subtle: 'border-border/50',
    default: 'border-border',
    hover: 'hover:border-slate-500',
    focus: 'focus:border-emerald-500',
  },
  variant: {
    emerald: {
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/30',
      text: 'text-emerald-400',
      hoverBg: 'hover:bg-emerald-500/20',
      hoverBorder: 'hover:border-emerald-500/50',
      glow: 'shadow-emerald-900/30',
    },
    amber: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
      text: 'text-amber-400',
      hoverBg: 'hover:bg-amber-500/20',
      hoverBorder: 'hover:border-amber-500/50',
      glow: 'shadow-amber-900/30',
    },
    sky: {
      bg: 'bg-sky-500/10',
      border: 'border-sky-500/30',
      text: 'text-sky-400',
      hoverBg: 'hover:bg-sky-500/20',
      hoverBorder: 'hover:border-sky-500/50',
      glow: 'shadow-sky-900/30',
    },
    rose: {
      bg: 'bg-rose-500/10',
      border: 'border-rose-500/30',
      text: 'text-rose-400',
      hoverBg: 'hover:bg-rose-500/20',
      hoverBorder: 'hover:border-rose-500/50',
      glow: 'shadow-rose-900/30',
    },
    indigo: {
      bg: 'bg-indigo-500/10',
      border: 'border-indigo-500/30',
      text: 'text-indigo-400',
      hoverBg: 'hover:bg-indigo-500/20',
      hoverBorder: 'hover:border-indigo-500/50',
      glow: 'shadow-indigo-900/30',
    },
    cyan: {
      bg: 'bg-cyan-500/10',
      border: 'border-cyan-500/30',
      text: 'text-cyan-400',
      hoverBg: 'hover:bg-cyan-500/20',
      hoverBorder: 'hover:border-cyan-500/50',
      glow: 'shadow-cyan-900/30',
    },
    slate: {
      bg: 'bg-surface-elevated',
      border: 'border-border',
      text: 'text-slate-300',
      hoverBg: 'hover:bg-slate-700',
      hoverBorder: 'hover:border-slate-500',
      glow: 'shadow-slate-900/30',
    },
  },
} as const;
