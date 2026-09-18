import React from 'react';
import { Boxes, PanelLeftClose, PanelLeft, X } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';

interface SidebarHeaderProps {
  isCollapsed: boolean;
  onNavigate: (view: string) => void;
  onToggleCollapse: () => void;
  onCloseMobile?: () => void;
}

export const SidebarHeader: React.FC<SidebarHeaderProps> = ({
  isCollapsed,
  onNavigate,
  onToggleCollapse,
  onCloseMobile,
}) => {
  const { t } = useI18n();

  return (
    <div className="h-14 flex items-center justify-between px-3 border-b border-border">
      {!isCollapsed ? (
        <div className="flex items-center space-x-2.5 min-w-0 flex-1">
          <div
            className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0 shadow-md shadow-emerald-900/30 cursor-pointer"
            onClick={() => onNavigate('dashboard')}
          >
            <Boxes className="w-4 h-4 text-white" />
          </div>
          <div
            className="truncate cursor-pointer flex-1"
            onClick={() => onNavigate('dashboard')}
          >
            <span className="font-bold text-foreground tracking-tight text-xs block leading-none">
              StorageOps
            </span>
            <span className="text-[10px] block text-slate-400 truncate font-mono mt-0.5">
              DCIM Platform
            </span>
          </div>
          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-foreground hover:bg-surface-elevated active:scale-90 transition-all shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          {/* Desktop Collapse Button */}
          <button
            type="button"
            onClick={onToggleCollapse}
            title={t('common.collapseSidebar')}
            className="hidden md:block p-1.5 rounded-lg text-slate-400 hover:text-foreground hover:bg-surface-elevated active:scale-90 transition-all shrink-0 cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="mx-auto">
          <button
            type="button"
            onClick={onToggleCollapse}
            title={t('common.expandSidebar')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-foreground hover:bg-surface-elevated active:scale-90 transition-all cursor-pointer"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
