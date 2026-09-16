import { Asset, Item, Location } from '../../../types';
import { StagedRow, StagedSkuGroup, StagedConsumableItem } from './StagingIntakeTypes';

export const SYSTEM_STAGING_LOCATION_ID = 'loc-system-staging';

export const VIRTUAL_STAGING_LOCATION: Location = {
  id: SYSTEM_STAGING_LOCATION_ID,
  name: 'Inbound Staging Buffer',
  location_type: 'staging',
  code: 'SYS-STG',
  barcode: 'LOC-SYS-STG',
  level_depth: 0,
  sort_order: 0,
  id_path: '/loc-system-staging',
  name_path: 'Inbound Staging Buffer',
  capacity_total: 999999,
  capacity_used: 0,
  is_active: true,
  created_at: new Date().toISOString(),
};

export function identifyStagingLocations(locations: Location[]): Location[] {
  const directStaging = new Set<string>([SYSTEM_STAGING_LOCATION_ID]);
  locations.forEach((l) => {
    const n = (l.name || '').toLowerCase();
    const c = (l.code || '').toLowerCase();
    const t = (l.location_type || '').toLowerCase();
    if (
      l.id === SYSTEM_STAGING_LOCATION_ID ||
      t === 'staging' ||
      t === 'cage' ||
      n.includes('staging') ||
      n.includes('stg') ||
      n.includes('depot') ||
      c.includes('stg')
    ) {
      directStaging.add(l.id);
    }
  });

  const isDescendantOfStaging = (l: Location): boolean => {
    if (directStaging.has(l.id)) return true;
    if (l.parent_id && directStaging.has(l.parent_id)) return true;
    if (l.id_path && Array.from(directStaging).some((sid) => l.id_path?.includes(sid))) return true;
    return false;
  };

  const matched = locations.filter(isDescendantOfStaging);
  const results = matched.length > 0 ? [...matched] : [...locations];
  if (!results.some((l) => l.id === SYSTEM_STAGING_LOCATION_ID)) {
    results.unshift(VIRTUAL_STAGING_LOCATION);
  }
  return results;
}

export function buildStagingRows(
  assets: Asset[],
  items: Item[],
  locations: Location[],
  stagingLocIds: Set<string>
): StagedRow[] {
  const locMap = new Map<string, Location>();
  locations.forEach((l) => locMap.set(l.id, l));

  // 1. Group Serialized Assets located in Staging, Virtual Buffer, or unassigned in_stock
  const stagedAssets = assets.filter((a) => {
    if (!a.location_id || a.location_id === SYSTEM_STAGING_LOCATION_ID) return a.status === 'in_stock';
    return stagingLocIds.has(a.location_id) && a.status === 'in_stock';
  });

  const skuGroups = new Map<string, StagedSkuGroup>();
  stagedAssets.forEach((a) => {
    const matchingItem = items.find((i) => i.id === a.item_id || i.name === a.model_name);
    const skuKey = matchingItem?.sku || a.asset_tag.split('-')[0] || a.model_name || 'SKU-GENERIC';
    const locName = (a.location_id && locMap.get(a.location_id)?.name) || 'Virtual Staging Buffer';

    if (!skuGroups.has(skuKey)) {
      skuGroups.set(skuKey, {
        id: skuKey,
        itemId: matchingItem?.id || a.item_id || a.id,
        sku: skuKey,
        name: a.model_name || matchingItem?.name || 'Hardware Asset',
        category: matchingItem?.category || a.category_id || 'Hardware',
        deviceType: a.device_type,
        formFactorU: a.form_factor_u,
        isSerialized: true,
        sourceLocationId: a.location_id || '',
        sourceLocationName: locName,
        totalUnits: 0,
        destLocationId: '',
        serials: [],
      });
    }

    const grp = skuGroups.get(skuKey)!;
    grp.totalUnits += 1;
    grp.serials.push({
      assetId: a.id,
      assetTag: a.asset_tag,
      serialNumber: a.serial_number,
      status: a.status,
      sourceLocationId: a.location_id || '',
      destLocationId: '',
    });
  });

  // 2. Consumables in Staging
  const firstStaging = Array.from(stagingLocIds)[0] || SYSTEM_STAGING_LOCATION_ID;
  const firstStagingName = (firstStaging && locMap.get(firstStaging)?.name) || 'Virtual Staging Buffer';

  const consumableRows: StagedConsumableItem[] = items
    .filter((i) => !i.is_serialized && i.total_on_hand > 0)
    .map((i) => ({
      id: `csm-${i.id}`,
      itemId: i.id,
      sku: i.sku,
      name: i.name,
      category: i.category,
      isSerialized: false as const,
      unitOfMeasure: i.unit_of_measure || 'pcs',
      sourceLocationId: firstStaging,
      sourceLocationName: firstStagingName,
      stagedQty: i.total_on_hand,
      transferQty: i.total_on_hand,
      destLocationId: '',
    }));

  return [...Array.from(skuGroups.values()), ...consumableRows];
}

export interface StagingFilterCriteria {
  searchQuery: string;
  selectedSourceId: string;
  selectedType: 'all' | 'asset' | 'consumable';
  selectedStatus: 'all' | 'assigned' | 'unassigned';
}

export function filterStagedRows(rows: StagedRow[], filters: StagingFilterCriteria): StagedRow[] {
  const { searchQuery, selectedSourceId, selectedType, selectedStatus } = filters;
  const q = searchQuery.trim().toLowerCase();

  return rows.filter((r) => {
    if (q) {
      const matchSku = r.sku.toLowerCase().includes(q);
      const matchName = r.name.toLowerCase().includes(q);
      const matchCat = r.category.toLowerCase().includes(q);
      let matchSerials = false;
      if (r.isSerialized) {
        matchSerials = (r as StagedSkuGroup).serials.some(
          (s) => s.serialNumber.toLowerCase().includes(q) || s.assetTag.toLowerCase().includes(q)
        );
      }
      if (!matchSku && !matchName && !matchCat && !matchSerials) return false;
    }

    if (selectedSourceId !== 'all' && r.sourceLocationId !== selectedSourceId) return false;
    if (selectedType === 'asset' && !r.isSerialized) return false;
    if (selectedType === 'consumable' && r.isSerialized) return false;

    if (selectedStatus === 'assigned') {
      if (r.isSerialized) {
        if ((r as StagedSkuGroup).serials.some((s) => !s.destLocationId)) return false;
      } else {
        if (!r.destLocationId) return false;
      }
    } else if (selectedStatus === 'unassigned') {
      if (r.isSerialized) {
        if ((r as StagedSkuGroup).serials.every((s) => Boolean(s.destLocationId))) return false;
      } else {
        if (Boolean(r.destLocationId)) return false;
      }
    }

    return true;
  });
}

export function computeStagedMetrics(rows: StagedRow[]) {
  let totalUnits = 0;
  let assignedCount = 0;
  let unassignedCount = 0;

  rows.forEach((r) => {
    if (r.isSerialized) {
      const grp = r as StagedSkuGroup;
      grp.serials.forEach((s) => {
        totalUnits += 1;
        if (s.destLocationId) assignedCount += 1;
        else unassignedCount += 1;
      });
    } else {
      totalUnits += (r as StagedConsumableItem).transferQty;
      if (r.destLocationId) assignedCount += 1;
      else unassignedCount += 1;
    }
  });

  return { totalSkus: rows.length, totalUnits, assignedCount, unassignedCount };
}
