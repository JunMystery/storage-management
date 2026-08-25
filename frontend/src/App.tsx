import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './views/DashboardView';
import { LocationsView } from './views/LocationsView';
import { AssetsView } from './views/AssetsView';
import { InventoryView } from './views/InventoryView';
import { TransactionsView } from './views/TransactionsView';
import { ScannerView } from './views/ScannerView';
import { ProcurementView } from './views/ProcurementView';
import { AuditView } from './views/AuditView';
import { UsersView } from './views/UsersView';
import { LoginView } from './views/LoginView';
import { EntityDetailProvider } from './components/details/EntityDetailContext';
import { AssetDetailModal } from './components/details/AssetDetailModal';
import { ItemDetailModal } from './components/details/ItemDetailModal';

export const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <span className="text-xs text-slate-400 font-mono">Initializing Storage Engine...</span>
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
        onNavigate={(v) => setCurrentView(v)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />
      <main className="flex-1 min-w-0 p-6 overflow-y-auto max-w-7xl mx-auto w-full">
        <div key={currentView} className="animate-view-fade">
          {currentView === 'dashboard' && <DashboardView onNavigate={(v) => setCurrentView(v)} />}
          {currentView === 'locations' && <LocationsView />}
          {currentView === 'assets' && <AssetsView />}
          {currentView === 'inventory' && <InventoryView />}
          {currentView === 'transactions' && <TransactionsView />}
          {currentView === 'procurement' && <ProcurementView />}
          {currentView === 'audits' && <AuditView />}
          {currentView === 'scanner' && <ScannerView />}
          {currentView === 'users' && <UsersView />}
        </div>
      </main>

      {/* Global Floating Detail Modals */}
      <AssetDetailModal />
      <ItemDetailModal />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <EntityDetailProvider>
      <AppContent />
    </EntityDetailProvider>
  );
};
