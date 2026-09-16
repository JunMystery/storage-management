export type PutawayEntityType = 'asset' | 'consumable';

export interface PutawayStagedItem {
  id: string; // Internal row ID
  entity_type: PutawayEntityType;
  item_id?: string;
  asset_id?: string;
  asset_tag?: string;
  serial_number?: string;
  name: string;
  sku: string;
  category?: string;
  source_location_id?: string;
  source_location_name: string;
  dest_location_id: string;
  quantity: number;
  available_qty?: number;
}

export interface PutawayDraftData {
  saved_at: string;
  items: PutawayStagedItem[];
}
