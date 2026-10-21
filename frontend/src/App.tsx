import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { useI18n } from './i18n/useI18n';
import { NavigationProvider, useAppNavigation } from './context/NavigationContext';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './views/DashboardView';
import { LocationsView } from './views/LocationsView';
import { CategoriesView } from './views/CategoriesView';
import { CatalogView } from './views/CatalogView';
import { InventoryAssetsView } from './views/InventoryAssetsView';
import { TransactionsView } from './views/TransactionsView';
import { ScannerView } from './views/ScannerView';
import { ProcurementView } from './views/ProcurementView';
import { VendorView } from './views/VendorView';
import { AuditView } from './views/AuditView';
import { UsersView } from './views/UsersView';
import { SystemSettingsView } from './views/admin/SystemSettingsView';
import { LoginView } from './views/LoginView';
import { TransfersHubView } from './views/logistics/TransfersHubView';
import { POStagingView } from './views/logistics/POStagingView';
import { EntityDetailProvider } from './components/details/EntityDetailContext';
import { ContextMenuProvider } from './context/ContextMenuContext';
import { DialogProvider } from './context/DialogContext';
import { AssetDetailModal } from './components/details/AssetDetailModal';
import { ItemQuickModal } from './components/details/ItemQuickModal';
import { OrderQuickModal } from './components/details/OrderQuickModal';
import { TransactionQuickModal } from './components/details/TransactionQuickModal';
import { DepartmentProvider } from './context/DepartmentContext';
import { DepartmentHeaderSwitcher } from './components/layout/DepartmentHeaderSwitcher';
import { AuditKioskView } from './views/audit/AuditKioskView';
import { AccountDetailView } from './views/AccountDetailView';
import { ForcePasswordChangeModal } from './components/account/ForcePasswordChangeModal';

export const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { t } = useI18n();
  const { currentView, navigateToView } = useAppNavigation();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  const searchParams = new URLSearchParams(window.location.search);
  const kioskToken = searchParams.get('audit_token') || searchParams.get('token');
  const isKiosk = window.location.pathname.includes('audit-kiosk') || (!!kioskToken && searchParams.has('token'));

  if (isKiosk && kioskToken) {
    return <AuditKioskView token={kioskToken} />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <span className="text-xs text-slate-400 font-mono">{t('common.initializingEngine')}</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginView />;
  }

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar
        currentView={currentView}
        onNavigate={(v) => navigateToView(v)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />
      <main className="main-view-container flex-1 min-w-0 px-3.5 py-3 sm:px-4 sm:py-3.5 overflow-y-auto w-full">
        <DepartmentHeaderSwitcher
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />
        <div key={currentView} className="animate-view-fade">
          {currentView === 'dashboard' && <DashboardView onNavigate={(v) => navigateToView(v)} />}
          {currentView === 'locations' && <LocationsView />}
          {currentView === 'categories' && <CategoriesView />}
          {currentView === 'catalog' && <CatalogView />}
          {(currentView === 'inventory-assets' || currentView === 'assets' || currentView === 'inventory') && (
            <InventoryAssetsView />
          )}
          {(currentView === 'dispatch' || currentView === 'staging-intake') && <TransfersHubView />}
          {currentView === 'po-staging' && <POStagingView />}
          {currentView === 'transactions' && <TransactionsView />}
          {currentView === 'procurement' && <ProcurementView />}
          {currentView === 'vendors' && <VendorView />}
          {currentView === 'audits' && <AuditView />}
          {currentView === 'scanner' && <ScannerView />}
          {(currentView === 'users' || currentView === 'departments') && <UsersView />}
          {currentView === 'system-settings' && user?.role === 'admin' && <SystemSettingsView />}
          {currentView === 'account' && <AccountDetailView />}
        </div>
      </main>

      {/* Global Quick Preview Peeks */}
      <AssetDetailModal />
      <ItemQuickModal />
      <OrderQuickModal />
      <TransactionQuickModal />
      <ForcePasswordChangeModal />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <NavigationProvider>
      <DepartmentProvider>
        <EntityDetailProvider>
          <ContextMenuProvider>
            <DialogProvider>
              <AppContent />
            </DialogProvider>
          </ContextMenuProvider>
        </EntityDetailProvider>
      </DepartmentProvider>
    </NavigationProvider>
  );
};