import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/useI18n';
import { LanguageSelector } from './LanguageSelector';
import { ThemeToggle } from './ThemeToggle';
import {
  PanelLeftClose,
  PanelLeft,
  LayoutDashboard,
  MapPin,
  Boxes,
  History,
  ShoppingCart,
  ClipboardCheck,
  ScanLine,
  Users,
  LogOut,
  ArrowRightLeft,
  Library,
  X,
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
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
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const { user, logout } = useAuth();
  const { t } = useI18n();

  const handleNavigate = (view: string) => {
    onNavigate(view);
    onCloseMobile?.();
  };

  const allowed = user?.allowed_views;

  const isViewAllowed = (id: string) => {
    if (!allowed || allowed.length === 0 || user?.role === 'admin') return true;
    if (id === 'inventory-assets') {
      return allowed.includes('inventory-assets') || allowed.includes('assets') || allowed.includes('inventory');
    }
    if (id === 'dispatch') {
      return allowed.includes('dispatch') || allowed.includes('staging-intake') || allowed.includes('logistics');
    }
    if (id === 'catalog') {
      return allowed.includes('catalog') || allowed.includes('categories');
    }
    if (id === 'procurement') {
      return allowed.includes('procurement') || allowed.includes('vendors');
    }
    if (id === 'users') {
      return allowed.includes('users') || allowed.includes('departments');
    }
    return allowed.includes(id);
  };

  const navSections: NavSection[] = [
    {
      title: t('nav.overview'),
      items: [
        { id: 'dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
      ].filter((item) => isViewAllowed(item.id)),
    },
    {
      title: t('nav.logistics'),
      items: [
        { id: 'dispatch', label: t('nav.shortTransfers'), icon: ArrowRightLeft },
        { id: 'scanner', label: t('nav.scanner'), icon: ScanLine },
        { id: 'transactions', label: t('nav.transactions'), icon: History },
      ].filter((item) => isViewAllowed(item.id)),
    },
    {
      title: t('nav.assetsAndStock'),
      items: [
        { id: 'inventory-assets', label: t('nav.inventoryAndAssets'), icon: Boxes },
        { id: 'audits', label: t('nav.audits'), icon: ClipboardCheck },
      ].filter((item) => isViewAllowed(item.id)),
    },
    {
      title: t('nav.infrastructure'),
      items: [
        { id: 'locations', label: t('nav.locations'), icon: MapPin },
        { id: 'catalog', label: t('nav.shortCatalog'), icon: Library },
      ].filter((item) => isViewAllowed(item.id)),
    },
    {
      title: t('nav.supplyChain'),
      items: [
        { id: 'procurement', label: t('nav.shortProcurement'), icon: ShoppingCart },
      ].filter((item) => isViewAllowed(item.id)),
    },
    ...(user?.role === 'admin'
      ? [
          {
            title: t('nav.administration'),
            items: [
              { id: 'users', label: t('nav.shortAdmin'), icon: Users },
            ],
          },
        ]
      : []),
  ].filter((section) => section.items.length > 0);

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden transition-opacity animate-fade-in cursor-pointer"
          aria-hidden="true"
        />
      )}

      <aside
        className={`bg-surface border-r border-border flex flex-col justify-between transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] select-none shrink-0
          fixed inset-y-0 left-0 z-50 md:sticky md:top-0 md:h-screen
          ${isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'}
          ${isCollapsed ? 'md:w-16 w-64' : 'w-64 md:w-60'}
        `}
      >
        {/* Brand & Toggle Header */}
        <div className="overflow-y-auto flex-1">
          <div className="h-14 flex items-center justify-between px-3 border-b border-border">
            {!isCollapsed ? (
              <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                <div
                  className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0 shadow-md shadow-emerald-900/30 cursor-pointer"
                  onClick={() => handleNavigate('dashboard')}
                >
                  <Boxes className="w-4 h-4 text-white" />
                </div>
                <div
                  className="truncate cursor-pointer flex-1"
                  onClick={() => handleNavigate('dashboard')}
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

        {/* Grouped Navigation List */}
        <nav className="p-2 space-y-3">
          {navSections.map((section, sIdx) => (
            <div key={section.title} className="space-y-0.5">
              {!isCollapsed ? (
                <div className="text-[9px] font-bold text-slate-500 uppercase tracking-wider px-2.5 pt-1.5 pb-0.5">
                  {section.title}
                </div>
              ) : (
                sIdx > 0 && <div className="my-1.5 border-t border-border/50" />
              )}

              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  currentView === item.id ||
                  (item.id === 'inventory-assets' && (currentView === 'assets' || currentView === 'inventory'));
                return (
                  <div key={item.id} className="relative group">
                    <button
                      onClick={() => handleNavigate(item.id)}
                      className={`w-full flex items-center rounded-xl text-xs font-semibold transition-all duration-150 active:scale-95 ${
                        isCollapsed ? 'justify-center p-2.5' : 'px-2.5 py-2 space-x-2.5'
                      } ${
                        isActive
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm'
                          : 'text-slate-300 hover:bg-surface-elevated hover:text-foreground'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-foreground'}`} />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                    </button>

                    {/* Floating Tooltip in Collapsed Mode */}
                    {isCollapsed && (
                      <div className="absolute left-[calc(100%+8px)] top-1/2 -translate-y-1/2 z-50 px-2.5 py-1 bg-surface-elevated text-foreground text-[11px] font-semibold rounded-lg shadow-xl border border-border opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-150 whitespace-nowrap">
                        {item.label}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* User Profile, Theme & Language Selector Footer */}
      <div className="p-2.5 border-t border-border bg-surface-elevated/30 space-y-2 shrink-0">
        <div className={`flex items-center gap-1.5 ${isCollapsed ? 'flex-col justify-center' : 'justify-between'}`}>
          <ThemeToggle compact={isCollapsed} />
          <LanguageSelector compact={isCollapsed} />
        </div>

        {!isCollapsed ? (
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center space-x-2 overflow-hidden">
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
            </div>

            <button
              onClick={logout}
              title={t('auth.signOut')}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg active:scale-90 transition-all shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex justify-center pt-1 relative group">
            <button
              onClick={logout}
              title={t('auth.signOut')}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg active:scale-90 transition-all"
            >
              <LogOut className="w-4 h-4" />
            </button>
            <div className="absolute left-[calc(100%+8px)] top-1/2 -translate-y-1/2 z-50 px-2.5 py-1 bg-surface-elevated text-rose-400 text-[11px] font-semibold rounded-lg shadow-xl border border-border opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap">
              {t('auth.signOut')}
            </div>
          </div>
        )}
      </div>
    </aside>
    </>
  );
};
