import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/useI18n';
import { LanguageSelector } from './LanguageSelector';
import {
  PanelLeftClose,
  PanelLeft,
  LayoutDashboard,
  MapPin,
  Server,
  Boxes,
  History,
  ShoppingCart,
  ClipboardCheck,
  ScanLine,
  Users,
  LogOut,
  User as UserIcon,
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  isCollapsed,
  onToggleCollapse,
}) => {
  const { user, logout } = useAuth();
  const { t } = useI18n();

  const allowed = user?.allowed_views;

  const isViewAllowed = (id: string) => {
    if (!allowed || allowed.length === 0 || user?.role === 'admin') return true;
    return allowed.includes(id);
  };

  const navSections: NavSection[] = [
    {
      title: 'Main',
      items: [
        { id: 'dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
      ].filter((item) => isViewAllowed(item.id)),
    },
    {
      title: 'Infrastructure',
      items: [
        { id: 'locations', label: t('nav.locations'), icon: MapPin },
        { id: 'assets', label: t('nav.assets'), icon: Server },
        { id: 'inventory', label: t('nav.inventory'), icon: Boxes },
      ].filter((item) => isViewAllowed(item.id)),
    },
    {
      title: 'Operations & Audit',
      items: [
        { id: 'scanner', label: t('nav.scanner'), icon: ScanLine },
        { id: 'audits', label: t('nav.audits'), icon: ClipboardCheck },
        { id: 'procurement', label: t('nav.procurement'), icon: ShoppingCart },
        { id: 'transactions', label: t('nav.transactions'), icon: History },
      ].filter((item) => isViewAllowed(item.id)),
    },
    ...(user?.role === 'admin'
      ? [
          {
            title: 'Administration',
            items: [{ id: 'users', label: t('nav.users'), icon: Users }],
          },
        ]
      : []),
  ].filter((section) => section.items.length > 0);

  return (
    <aside
      className={`bg-surface border-r border-border h-screen sticky top-0 flex flex-col justify-between transition-all duration-300 z-30 shrink-0 select-none ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand & Show/Collapse Toggle Header */}
      <div className="overflow-y-auto flex-1">
        <div className="h-16 flex items-center justify-between px-3.5 border-b border-border">
          {!isCollapsed ? (
            <div className="flex items-center space-x-3 min-w-0 flex-1">
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Collapse sidebar"
                className="bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/25 hover:border-emerald-500/50 p-2 rounded-xl text-emerald-400 hover:text-emerald-300 transition-all shrink-0 cursor-pointer shadow-sm"
              >
                <PanelLeftClose className="w-5 h-5" />
              </button>
              <div
                className="truncate cursor-pointer"
                onClick={() => onNavigate('dashboard')}
              >
                <span className="font-bold text-white tracking-wide text-sm block">
                  STORAGE ENGINE
                </span>
                <span className="text-[10px] block text-slate-400 truncate font-mono">
                  IT Infrastructure Hub
                </span>
              </div>
            </div>
          ) : (
            <div className="mx-auto">
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Expand sidebar"
                className="bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/25 hover:border-emerald-500/50 p-2 rounded-xl text-emerald-400 hover:text-emerald-300 transition-all cursor-pointer shadow-sm"
              >
                <PanelLeft className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        {/* Grouped Navigation List */}
        <nav className="p-3 space-y-4">
          {navSections.map((section, sIdx) => (
            <div key={section.title} className="space-y-1">
              {!isCollapsed ? (
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-3 pt-1 pb-0.5">
                  {section.title}
                </div>
              ) : (
                sIdx > 0 && <div className="my-2 border-t border-border/50" />
              )}

              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    title={isCollapsed ? item.label : undefined}
                    className={`w-full flex items-center rounded-xl text-xs font-semibold transition-all ${
                      isCollapsed ? 'justify-center p-3' : 'px-3 py-2.5 space-x-3'
                    } ${
                      isActive
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm'
                        : 'text-slate-300 hover:bg-surface-elevated hover:text-white'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* User Profile & Language Selector Footer */}
      <div className="p-3 border-t border-border bg-surface-elevated/30 space-y-2 shrink-0">
        <div className="flex justify-center">
          <LanguageSelector compact={isCollapsed} />
        </div>

        {!isCollapsed ? (
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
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
              className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400"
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
