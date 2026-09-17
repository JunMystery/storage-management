import { Asset, Item } from './index';

export type UnifiedRecordType = 'asset' | 'consumable';

export interface UnifiedInventoryRecord {
  id: string;
  type: UnifiedRecordType;
  name: string;
  code: string; // asset_tag or sku
  modelOrSubtext: string;
  categoryName: string;
  categoryId: string;
  categoryPath?: string;
  imageUrl?: string;

  // Polymorphic identifier / quantity
  identifierOrQuantity: {
    serialNumber?: string;
    quantity?: number;
    unitOfMeasure?: string;
    isLowStock?: boolean;
    isOutOfStock?: boolean;
  };

  // Polymorphic location
  locationName: string;
  locationId?: string;
  rackPlacement?: string;

  // Status
  status: string;

  // Raw references
  rawAsset?: Asset;
  rawItem?: Item;
}

export interface UnifiedInventoryFilters {
  type: 'all' | 'asset' | 'consumable';
  categoryId: string;
  locationId: string;
  status: string;
  stockAlert: 'all' | 'low_stock' | 'in_stock';
}

export const DEFAULT_UNIFIED_FILTERS: UnifiedInventoryFilters = {
  type: 'all',
  categoryId: 'all',
  locationId: 'all',
  status: 'all',
  stockAlert: 'all',
};
