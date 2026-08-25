import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/useI18n';
import { LanguageSelector } from './LanguageSelector';
import {
  Server,
  LayoutDashboard,
  MapPin,
  Package,
  Boxes,
  History,
  ShoppingCart,
  ClipboardCheck,
  ScanLine,
  Users,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User as UserIcon,
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  isCollapsed,
  onToggleCollapse,
}) => {
  const { user, logout } = useAuth();
  const { t } = useI18n();

  const allNavItems = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { id: 'locations', label: t('nav.locations'), icon: MapPin },
    { id: 'assets', label: t('nav.assets'), icon: Package },
    { id: 'inventory', label: t('nav.inventory'), icon: Boxes },
    { id: 'transactions', label: t('nav.transactions'), icon: History },
    { id: 'procurement', label: t('nav.procurement'), icon: ShoppingCart },
    { id: 'audits', label: t('nav.audits'), icon: ClipboardCheck },
    { id: 'scanner', label: t('nav.scanner'), icon: ScanLine },
  ];

  // Filter based on user's allowed_views (if defined) and append Users for Admin
  const allowed = user?.allowed_views;
  const filteredNavItems = allNavItems.filter((item) => {
    if (!allowed || allowed.length === 0 || user?.role === 'admin') {
      return true;
    }
    return allowed.includes(item.id);
  });

  if (user?.role === 'admin') {
    filteredNavItems.push({ id: 'users', label: t('nav.users'), icon: Users });
  }

  const navItems = filteredNavItems;

  return (
    <aside
      className={`bg-surface border-r border-border h-screen sticky top-0 flex flex-col justify-between transition-all duration-300 z-30 shrink-0 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand & Collapse Header */}
      <div>
        <div className="h-16 flex items-center justify-between px-4 border-b border-border">
          {!isCollapsed ? (
            <div
              className="flex items-center space-x-3 cursor-pointer overflow-hidden select-none"
              onClick={() => onNavigate('dashboard')}
            >
              <div className="bg-emerald-500/10 border border-emerald-500/30 p-2 rounded-lg text-emerald-400 shrink-0">
                <Server className="w-5 h-5" />
              </div>
              <div className="truncate">
                <span className="font-bold text-white tracking-wide text-sm block">
                  STORAGE ENGINE
                </span>
                <span className="text-[10px] block text-slate-400 truncate">
                  IT Infrastructure Hub
                </span>
              </div>
            </div>
          ) : (
            <div
              className="mx-auto cursor-pointer"
              onClick={() => onNavigate('dashboard')}
              title="Storage Engine"
            >
              <div className="bg-emerald-500/10 border border-emerald-500/30 p-2 rounded-lg text-emerald-400">
                <Server className="w-5 h-5" />
              </div>
            </div>
          )}

          <button
            onClick={onToggleCollapse}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition-colors ${
              isCollapsed ? 'hidden' : 'block'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Collapsed expand floating toggle */}
        {isCollapsed && (
          <div className="py-2 px-3 flex justify-center border-b border-border/50">
            <button
              onClick={onToggleCollapse}
              title="Expand sidebar"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation Item List */}
        <nav className="p-3 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center rounded-lg text-sm font-medium transition-all ${
                  isCollapsed ? 'justify-center p-3' : 'px-3.5 py-2.5 space-x-3'
                } ${
                  isActive
                    ? 'bg-surface-elevated text-emerald-400 border border-border shadow-sm'
                    : 'text-slate-300 hover:bg-surface-elevated/60 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Profile & Language Selector Footer */}
      <div className="p-3 border-t border-border bg-surface-elevated/30 space-y-2">
        <div className="flex justify-center">
          <LanguageSelector compact={isCollapsed} />
        </div>

        {!isCollapsed ? (
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                <UserIcon className="w-4 h-4" />
              </div>
              <div className="truncate">
                <span className="text-xs font-semibold text-white block truncate">
                  {user?.full_name || user?.username}
                </span>
                <span className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold block">
                  {user?.role}
                </span>
              </div>
            </div>

            <button
              onClick={logout}
              title={t('auth.signOut')}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-3 pt-1">
            <div
              className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400"
              title={`${user?.full_name} (${user?.role})`}
            >
              <UserIcon className="w-4 h-4" />
            </div>
            <button
              onClick={logout}
              title={t('auth.signOut')}
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
