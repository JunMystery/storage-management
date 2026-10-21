import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/useI18n';
import { SidebarHeader } from './SidebarHeader';
import { SidebarUserFooter } from './SidebarUserFooter';
import {
  LayoutDashboard,
  MapPin,
  Boxes,
  History,
  ShoppingCart,
  ClipboardCheck,
  ScanLine,
  Users, Sliders,
  ArrowRightLeft,
  Library,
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
              { id: 'system-settings', label: t('nav.systemSettings'), icon: Sliders },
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
          <SidebarHeader
            isCollapsed={isCollapsed}
            onNavigate={handleNavigate}
            onToggleCollapse={onToggleCollapse}
            onCloseMobile={onCloseMobile}
          />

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
      <SidebarUserFooter
        isCollapsed={isCollapsed}
        user={user}
        onLogout={logout}
        onNavigate={handleNavigate}
      />
    </aside>
    </>
  );
};