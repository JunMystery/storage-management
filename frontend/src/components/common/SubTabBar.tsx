import React from 'react';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  count?: number;
}

interface SubTabBarProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
}

export const SubTabBar: React.FC<SubTabBarProps> = ({
  tabs,
  activeTab,
  onChange,
  className = '',
}) => {
  if (tabs.length <= 1) return null;

  return (
    <div className={`flex items-center gap-1.5 p-1 bg-surface-elevated/40 border border-border/60 rounded-xl w-fit max-w-full overflow-x-auto no-scrollbar ${className}`}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer ${
              isActive
                ? 'bg-surface border border-emerald-500/30 text-emerald-400 shadow-sm'
                : 'text-slate-400 hover:text-foreground hover:bg-surface/50'
            }`}
          >
            {Icon && <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                  isActive
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-surface-elevated text-slate-400'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
