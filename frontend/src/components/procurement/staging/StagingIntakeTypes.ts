export interface StagedSerialUnit {
  assetId: string;
  assetTag: string;
  serialNumber: string;
  status: string;
  sourceLocationId: string;
  destLocationId: string;
}

export interface StagedSkuGroup {
  id: string; // SKU identifier or itemId
  itemId: string;
  sku: string;
  name: string;
  category: string;
  deviceType?: string;
  formFactorU?: number;
  isSerialized: true;
  sourceLocationId: string;
  sourceLocationName: string;
  totalUnits: number;
  destLocationId: string;
  serials: StagedSerialUnit[];
}

export interface StagedConsumableItem {
  id: string; // item-location compound key
  itemId: string;
  sku: string;
  name: string;
  category: string;
  isSerialized: false;
  unitOfMeasure: string;
  sourceLocationId: string;
  sourceLocationName: string;
  stagedQty: number;
  transferQty: number;
  destLocationId: string;
}

export type StagedRow = StagedSkuGroup | StagedConsumableItem;
