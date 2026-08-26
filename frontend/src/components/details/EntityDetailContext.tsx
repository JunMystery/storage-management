import React, { createContext, useState, useCallback } from 'react';
import { Asset, Item, Order, MovementLedgerEntry } from '../../types';
import { request } from '../../lib/api';

interface EntityDetailContextType {
  // Quick View Modals
  activeAsset: Asset | null;
  activeItem: Item | null;
  activeOrder: Order | null;
  activeTransaction: MovementLedgerEntry | null;
  isLoading: boolean;

  // Quick Open Handlers (Lightweight modals)
  openAssetDetail: (assetOrTagOrId: Asset | string) => Promise<void>;
  openItemDetail: (itemOrSkuOrId: Item | string) => Promise<void>;
  openOrderDetail: (orderOrNumberOrId: Order | string) => Promise<void>;
  openTransactionDetail: (txOrId: MovementLedgerEntry | string) => Promise<void>;
  closeDetails: () => void;

  // View Navigation Callbacks (Optional hooks set by active view)
  onNavigateToFullAsset?: (assetId: string) => void;
  onNavigateToFullItem?: (itemId: string) => void;
  onNavigateToFullOrder?: (orderId: string) => void;
  onNavigateToFullTransaction?: (txId: string) => void;
  registerNavigationHandlers: (handlers: {
    onNavigateToFullAsset?: (assetId: string) => void;
    onNavigateToFullItem?: (itemId: string) => void;
    onNavigateToFullOrder?: (orderId: string) => void;
    onNavigateToFullTransaction?: (txId: string) => void;
  }) => void;
}

export const EntityDetailContext = createContext<EntityDetailContextType | undefined>(undefined);

export const EntityDetailProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeAsset, setActiveAsset] = useState<Asset | null>(null);
  const [activeItem, setActiveItem] = useState<Item | null>(null);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [activeTransaction, setActiveTransaction] = useState<MovementLedgerEntry | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [navHandlers, setNavHandlers] = useState<{
    onNavigateToFullAsset?: (assetId: string) => void;
    onNavigateToFullItem?: (itemId: string) => void;
    onNavigateToFullOrder?: (orderId: string) => void;
    onNavigateToFullTransaction?: (txId: string) => void;
  }>({});

  const registerNavigationHandlers = useCallback((handlers: typeof navHandlers) => {
    setNavHandlers((prev) => ({ ...prev, ...handlers }));
  }, []);

  const closeDetails = useCallback(() => {
    setActiveAsset(null);
    setActiveItem(null);
    setActiveOrder(null);
    setActiveTransaction(null);
  }, []);

  const openAssetDetail = useCallback(async (assetOrTagOrId: Asset | string) => {
    closeDetails();
    if (typeof assetOrTagOrId === 'object' && assetOrTagOrId !== null) {
      setActiveAsset(assetOrTagOrId);
      return;
    }
    setIsLoading(true);
    try {
      let asset: Asset | null = null;
      try {
        asset = await request<Asset>(`/api/v1/assets/${assetOrTagOrId}`);
      } catch {
        const list = await request<Asset[]>(`/api/v1/assets?search=${encodeURIComponent(assetOrTagOrId)}`);
        if (Array.isArray(list) && list.length > 0) asset = list[0];
      }
      setActiveAsset(asset);
    } catch (err) {
      console.error('Failed to load asset details:', err);
    } finally {
      setIsLoading(false);
    }
  }, [closeDetails]);

  const openItemDetail = useCallback(async (itemOrSkuOrId: Item | string) => {
    closeDetails();
    if (typeof itemOrSkuOrId === 'object' && itemOrSkuOrId !== null) {
      setActiveItem(itemOrSkuOrId);
      return;
    }
    setIsLoading(true);
    try {
      let item: Item | null = null;
      try {
        item = await request<Item>(`/api/v1/items/${itemOrSkuOrId}`);
      } catch {
        const list = await request<Item[]>(`/api/v1/items`);
        if (Array.isArray(list)) {
          item = list.find((i) => i.id === itemOrSkuOrId || i.sku === itemOrSkuOrId) || null;
        }
      }
      setActiveItem(item);
    } catch (err) {
      console.error('Failed to load item details:', err);
    } finally {
      setIsLoading(false);
    }
  }, [closeDetails]);

  const openOrderDetail = useCallback(async (orderOrNumberOrId: Order | string) => {
    closeDetails();
    if (typeof orderOrNumberOrId === 'object' && orderOrNumberOrId !== null) {
      setActiveOrder(orderOrNumberOrId);
      return;
    }
    setIsLoading(true);
    try {
      const order = await request<Order>(`/api/v1/orders/${orderOrNumberOrId}`);
      setActiveOrder(order || null);
    } catch (err) {
      console.error('Failed to load order details:', err);
    } finally {
      setIsLoading(false);
    }
  }, [closeDetails]);

  const openTransactionDetail = useCallback(async (txOrId: MovementLedgerEntry | string) => {
    closeDetails();
    if (typeof txOrId === 'object' && txOrId !== null) {
      setActiveTransaction(txOrId);
      return;
    }
    setIsLoading(true);
    try {
      const list = await request<MovementLedgerEntry[]>(`/api/v1/ledger`);
      if (Array.isArray(list)) {
        const found = list.find((t) => t.id === txOrId) || null;
        setActiveTransaction(found);
      }
    } catch (err) {
      console.error('Failed to load transaction details:', err);
    } finally {
      setIsLoading(false);
    }
  }, [closeDetails]);

  return (
    <EntityDetailContext.Provider
      value={{
        activeAsset,
        activeItem,
        activeOrder,
        activeTransaction,
        isLoading,
        openAssetDetail,
        openItemDetail,
        openOrderDetail,
        openTransactionDetail,
        closeDetails,
        onNavigateToFullAsset: navHandlers.onNavigateToFullAsset,
        onNavigateToFullItem: navHandlers.onNavigateToFullItem,
        onNavigateToFullOrder: navHandlers.onNavigateToFullOrder,
        onNavigateToFullTransaction: navHandlers.onNavigateToFullTransaction,
        registerNavigationHandlers,
      }}
    >
      {children}
    </EntityDetailContext.Provider>
  );
};
