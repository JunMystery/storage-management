import React from 'react';

export interface StatusOption {
  value: string;
  label: string;
  variant?: 'emerald' | 'sky' | 'amber' | 'rose' | 'purple' | 'slate';
  icon?: React.ReactNode;
}

interface StatusPillSelectorProps {
  options: StatusOption[];
  selectedValue: string;
  onChange: (value: string) => void;
  label?: string;
  columns?: 2 | 3 | 4;
}

export const StatusPillSelector: React.FC<StatusPillSelectorProps> = ({
  options,
  selectedValue,
  onChange,
  label,
  columns = 3,
}) => {
  const getColClass = () => {
    switch (columns) {
      case 2:
        return 'grid-cols-2';
      case 4:
        return 'grid-cols-2 sm:grid-cols-4';
      default:
        return 'grid-cols-3';
    }
  };

  return (
    <div>
      {label && (
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
          {label}
        </label>
      )}
      <div className={`grid ${getColClass()} gap-2`}>
        {options.map((opt) => {
          const isSelected = selectedValue === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all duration-150 active:scale-95 ${
                isSelected
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 shadow-sm shadow-emerald-900/20'
                  : 'bg-surface-elevated/60 border-border text-slate-300 hover:border-slate-500 hover:text-foreground'
              }`}
            >
              {opt.icon && <span className="shrink-0">{opt.icon}</span>}
              <span className="truncate">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
