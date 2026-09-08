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

interface NavigationContextValue {
  currentView: string;
  navigateToView: (view: string, payload?: NavigationFilterPayload) => void;
  pendingFilters: NavigationFilterPayload | null;
  consumePendingFilters: () => NavigationFilterPayload | null;
}

const NavigationContext = createContext<NavigationContextValue | undefined>(undefined);

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [pendingFilters, setPendingFilters] = useState<NavigationFilterPayload | null>(null);

  const navigateToView = useCallback((view: string, payload?: NavigationFilterPayload) => {
    if (payload) {
      setPendingFilters(payload);
    } else {
      setPendingFilters(null);
    }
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
