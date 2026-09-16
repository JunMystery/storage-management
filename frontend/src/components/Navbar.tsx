import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/useI18n';
import { Server, LayoutDashboard, MapPin, Package, ScanLine, ShoppingCart, ClipboardCheck, LogOut } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate }) => {
  const { user, logout } = useAuth();
  const { t } = useI18n();

  const navItems = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { id: 'locations', label: t('nav.locations'), icon: MapPin },
    { id: 'assets', label: t('nav.assets'), icon: Package },
    { id: 'procurement', label: t('nav.procurement'), icon: ShoppingCart },
    { id: 'audits', label: t('nav.audits'), icon: ClipboardCheck },
    { id: 'scanner', label: t('nav.scanner'), icon: ScanLine },
  ];

  return (
    <header className="bg-surface border-b border-border sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-8">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <div className="bg-emerald-500/10 border border-emerald-500/30 p-2 rounded-lg text-emerald-400">
              <Server className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-white tracking-wide text-lg">{t('nav.brand')}</span>
              <span className="text-xs block text-slate-400">{t('nav.brandSub')}</span>
            </div>
          </div>

          <nav className="hidden md:flex space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-surface-elevated text-emerald-400 border border-border'
                      : 'text-slate-300 hover:bg-surface-elevated/50 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right hidden sm:block">
            <span className="text-sm font-medium text-white block">{user?.full_name}</span>
            <span className="text-xs text-emerald-400 uppercase tracking-wider font-semibold">{user?.role}</span>
          </div>

          <button
            onClick={logout}
            title={t('auth.signOut')}
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg border border-transparent hover:border-rose-500/30 transition-all"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
