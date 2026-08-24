import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { DashboardView } from './views/DashboardView';
import { LocationsView } from './views/LocationsView';
import { AssetsView } from './views/AssetsView';
import { ScannerView } from './views/ScannerView';
import { ProcurementView } from './views/ProcurementView';
import { AuditView } from './views/AuditView';
import { LoginView } from './views/LoginView';

export const App: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const [currentView, setCurrentView] = useState<string>('dashboard');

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
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar currentView={currentView} onNavigate={(v) => setCurrentView(v)} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full">
        {currentView === 'dashboard' && <DashboardView onNavigate={(v) => setCurrentView(v)} />}
        {currentView === 'locations' && <LocationsView />}
        {currentView === 'assets' && <AssetsView />}
        {currentView === 'procurement' && <ProcurementView />}
        {currentView === 'audits' && <AuditView />}
        {currentView === 'scanner' && <ScannerView />}
      </main>
    </div>
  );
};
