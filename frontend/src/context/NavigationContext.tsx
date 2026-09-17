import React, { createContext, useContext, useState, useCallback } from 'react';
import { AssetFilterState } from '../components/asset/AssetFilterDialog';
import { InventoryFilterState } from '../components/inventory/InventoryFilterDialog';

export interface NavigationFilterPayload {
  assetFilters?: Partial<AssetFilterState>;
  inventoryFilters?: Partial<InventoryFilterState>;
  searchQuery?: string;
  activeTab?: string;
  orderId?: string;
}

export interface SubBreadcrumbItem {
  label: string;
  labelKey?: string;
  onBack?: () => void;
}

interface NavigationContextValue {
  currentView: string;
  navigateToView: (view: string, payload?: NavigationFilterPayload) => void;
  pendingFilters: NavigationFilterPayload | null;
  consumePendingFilters: () => NavigationFilterPayload | null;
  subBreadcrumb: SubBreadcrumbItem | null;
  setSubBreadcrumb: (item: SubBreadcrumbItem | null) => void;
  viewActiveTabs: Record<string, string>;
  setViewActiveTab: (view: string, tab: string) => void;
  getViewActiveTab: (view: string, defaultTab: string) => string;
}

const NavigationContext = createContext<NavigationContextValue | undefined>(undefined);

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [pendingFilters, setPendingFilters] = useState<NavigationFilterPayload | null>(null);
  const [subBreadcrumb, setSubBreadcrumb] = useState<SubBreadcrumbItem | null>(null);
  const [viewActiveTabs, setViewActiveTabs] = useState<Record<string, string>>({});

  const setViewActiveTab = useCallback((view: string, tab: string) => {
    setViewActiveTabs((prev) => ({ ...prev, [view]: tab }));
  }, []);

  const getViewActiveTab = useCallback((view: string, defaultTab: string) => {
    return viewActiveTabs[view] || defaultTab;
  }, [viewActiveTabs]);

  const navigateToView = useCallback((view: string, payload?: NavigationFilterPayload) => {
    if (payload) {
      setPendingFilters(payload);
      if (payload.activeTab) {
        setViewActiveTabs((prev) => ({ ...prev, [view]: payload.activeTab! }));
      }
    } else {
      setPendingFilters(null);
    }
    setSubBreadcrumb(null);
    setCurrentView(view);
  }, []);

  const consumePendingFilters = useCallback(() => {
    const filters = pendingFilters;
    setPendingFilters(null);
    return filters;
  }, [pendingFilters]);

  return (
    <NavigationContext.Provider
      value={{
        currentView,
        navigateToView,
        pendingFilters,
        consumePendingFilters,
        subBreadcrumb,
        setSubBreadcrumb,
        viewActiveTabs,
        setViewActiveTab,
        getViewActiveTab,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
};

export const useAppNavigation = (): NavigationContextValue => {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useAppNavigation must be used within a NavigationProvider');
  }
  return context;
};
