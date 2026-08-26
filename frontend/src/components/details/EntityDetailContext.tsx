import React, { createContext, useState, useCallback } from 'react';
import { Asset, Item } from '../../types';
import { request } from '../../lib/api';

interface EntityDetailContextType {
  activeAsset: Asset | null;
  activeItem: Item | null;
  isLoading: boolean;
  openAssetDetail: (assetOrTagOrId: Asset | string) => Promise<void>;
  openItemDetail: (itemOrSkuOrId: Item | string) => Promise<void>;
  closeDetails: () => void;
}

export const EntityDetailContext = createContext<EntityDetailContextType | undefined>(undefined);

export const EntityDetailProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeAsset, setActiveAsset] = useState<Asset | null>(null);
  const [activeItem, setActiveItem] = useState<Item | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const openAssetDetail = useCallback(async (assetOrTagOrId: Asset | string) => {
    setActiveItem(null);
    if (typeof assetOrTagOrId === 'object' && assetOrTagOrId !== null) {
      setActiveAsset(assetOrTagOrId);
      return;
    }

    setIsLoading(true);
    try {
      // 1. Try by exact ID
      let asset: Asset | null = null;
      try {
        asset = await request<Asset>(`/api/v1/assets/${assetOrTagOrId}`);
      } catch {
        // Fallback: search in list
        const list = await request<Asset[]>(`/api/v1/assets?search=${encodeURIComponent(assetOrTagOrId)}`);
        if (Array.isArray(list) && list.length > 0) {
          asset = list[0];
        }
      }
      setActiveAsset(asset);
    } catch (err) {
      console.error('Failed to load asset details:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const openItemDetail = useCallback(async (itemOrSkuOrId: Item | string) => {
    setActiveAsset(null);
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
  }, []);

  const closeDetails = useCallback(() => {
    setActiveAsset(null);
    setActiveItem(null);
  }, []);

  return (
    <EntityDetailContext.Provider
      value={{
        activeAsset,
        activeItem,
        isLoading,
        openAssetDetail,
        openItemDetail,
        closeDetails,
      }}
    >
      {children}
    </EntityDetailContext.Provider>
  );
};
