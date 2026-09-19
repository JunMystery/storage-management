import React from 'react';
import { LogOut } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSelector } from './LanguageSelector';

interface SidebarUserFooterProps {
  isCollapsed: boolean;
  user: any;
  onLogout: () => void;
  onNavigate?: (view: string) => void;
}

export const SidebarUserFooter: React.FC<SidebarUserFooterProps> = ({
  isCollapsed,
  user,
  onLogout,
  onNavigate,
}) => {
  const { t } = useI18n();

  return (
    <div className="p-2.5 border-t border-border bg-surface-elevated/30 space-y-2 shrink-0">
      <div className={`flex items-center gap-1.5 ${isCollapsed ? 'flex-col justify-center' : 'justify-between'}`}>
        <ThemeToggle compact={isCollapsed} />
        <LanguageSelector compact={isCollapsed} />
      </div>

      {!isCollapsed ? (
        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => onNavigate?.('account')}
            title={t('account.title')}
            className="flex items-center space-x-2 overflow-hidden text-left hover:opacity-80 transition cursor-pointer flex-1 mr-1"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-[10px] font-bold shrink-0 shadow-sm">
              {user?.username ? user.username.slice(0, 2).toUpperCase() : 'JM'}
            </div>
            <div className="truncate">
              <span className="text-xs font-semibold text-foreground block truncate">
                {user?.full_name || user?.username}
              </span>
              <span className="text-[9px] text-emerald-400 uppercase tracking-wider font-semibold block">
                {user?.role}
              </span>
            </div>
          </button>

          <button
            onClick={onLogout}
            title={t('auth.signOut')}
            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg active:scale-90 transition-all shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => onNavigate?.('account')}
            title={t('account.title')}
            className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-[10px] font-bold shrink-0 shadow-sm cursor-pointer hover:opacity-80 transition"
          >
            {user?.username ? user.username.slice(0, 2).toUpperCase() : 'JM'}
          </button>
          <div className="relative group">
            <button
              onClick={onLogout}
              title={t('auth.signOut')}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg active:scale-90 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
            <div className="absolute left-[calc(100%+8px)] top-1/2 -translate-y-1/2 z-50 px-2.5 py-1 bg-surface-elevated text-rose-400 text-[11px] font-semibold rounded-lg shadow-xl border border-border opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap">
              {t('auth.signOut')}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
