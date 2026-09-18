import { useState, useEffect, useMemo, useCallback } from 'react';
import { Asset, Location, Category, Item } from '../types';
import { UnifiedInventoryRecord, UnifiedInventoryFilters, DEFAULT_UNIFIED_FILTERS } from '../types/unifiedInventory';
import { request } from '../lib/api';
import { categoryApi } from '../lib/categoryApi';
import { searchCollection } from '../lib/searchEngine';
import { useDepartment } from '../context/DepartmentContext';

const UNIFIED_EXTRACTORS = [
  (r: UnifiedInventoryRecord) => [
    r.name,
    r.code,
    r.modelOrSubtext,
    r.categoryName,
    r.identifierOrQuantity.serialNumber,
    r.locationName,
    r.rackPlacement,
    r.rawAsset?.primary_ip,
    r.rawAsset?.primary_mac,
  ],
];

export function useUnifiedInventoryData() {
  const { currentDepartmentId } = useDepartment();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filters, setFilters] = useState<UnifiedInventoryFilters>(DEFAULT_UNIFIED_FILTERS);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const assetUrl = currentDepartmentId
        ? `/api/v1/assets?department_id=${currentDepartmentId}`
        : '/api/v1/assets';

      const itemUrl = currentDepartmentId
        ? `/api/v1/items?department_id=${currentDepartmentId}`
        : '/api/v1/items';

      const [locRes, assetsRes, itemsRes, catsRes] = await Promise.all([
        request<Location[]>('/api/v1/locations/tree'),
        request<Asset[]>(assetUrl),
        request<Item[]>(itemUrl),
        categoryApi.listFlat().catch(() => []),
      ]);

      setLocations(locRes || []);
      setAssets(assetsRes || []);
      setItems(itemsRes || []);
      setCategories(catsRes || []);
    } catch (err) {
      console.error('Failed to load unified inventory data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [currentDepartmentId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Build location map
  const locMap = useMemo(() => {
    const map = new Map<string, string>();
    const traverse = (locs: Location[]) => {
      for (const loc of locs) {
        map.set(loc.id, loc.name);
        if (loc.children) traverse(loc.children);
      }
    };
    traverse(locations);
    return map;
  }, [locations]);

  // Transform to Unified Records
  const unifiedRecords = useMemo<UnifiedInventoryRecord[]>(() => {
    const assetRecords: UnifiedInventoryRecord[] = assets.map((a) => {
      const locName = (a.location_id && locMap.get(a.location_id)) || a.location_id || '';
      const uDetails = a.rack_unit_start
        ? `U${a.rack_unit_start}${a.rack_unit_height && a.rack_unit_height > 1 ? `-${a.rack_unit_start + a.rack_unit_height - 1}` : ''}${a.rack_face ? ` (${a.rack_face})` : ''}`
        : undefined;

      return {
        id: a.id,
        type: 'asset',
        name: a.model_name || a.asset_tag,
        code: a.asset_tag,
        modelOrSubtext: [a.manufacturer, a.device_type].filter(Boolean).join(' • ') || a.model_name,
        categoryName: a.category_path || a.device_type || '',
        categoryId: a.category_id || '',
        categoryPath: a.category_path,
        imageUrl: a.image_url,
        identifierOrQuantity: {
          serialNumber: a.serial_number,
        },
        locationName: locName,
        locationId: a.location_id,
        rackPlacement: uDetails,
        status: a.status,
        rawAsset: a,
      };
    });

    const itemRecords: UnifiedInventoryRecord[] = items.map((i) => {
      const isLow = i.total_on_hand > 0 && i.total_on_hand <= i.min_stock_alert;
      const isOut = i.total_on_hand <= 0;
      return {
        id: i.id,
        type: 'consumable',
        name: i.name,
        code: i.sku,
        modelOrSubtext: i.description || i.unit_of_measure,
        categoryName: i.category_path || i.category || '',
        categoryId: i.category_id || '',
        categoryPath: i.category_path,
        imageUrl: i.image_url,
        identifierOrQuantity: {
          quantity: i.total_on_hand,
          unitOfMeasure: i.unit_of_measure,
          isLowStock: isLow,
          isOutOfStock: isOut,
        },
        locationName: '',
        status: isOut ? 'out_of_stock' : isLow ? 'low_stock' : 'in_stock',
        rawItem: i,
      };
    });

    return [...assetRecords, ...itemRecords];
  }, [assets, items, locMap]);

  // Filter records
  const filteredRecords = useMemo(() => {
    let result = unifiedRecords;

    if (filters.type !== 'all') {
      result = result.filter((r) => r.type === filters.type);
    }
    if (filters.categoryId !== 'all') {
      const cat = categories.find((c) => c.id === filters.categoryId);
      if (cat) {
        result = result.filter(
          (r) =>
            r.categoryId === filters.categoryId ||
            (r.categoryPath && r.categoryPath.startsWith(cat.name_path))
        );
      } else {
        result = result.filter((r) => r.categoryId === filters.categoryId);
      }
    }
    if (filters.locationId !== 'all') {
      result = result.filter((r) => r.locationId === filters.locationId);
    }
    if (filters.status !== 'all') {
      result = result.filter((r) => r.status === filters.status);
    }
    if (filters.stockAlert === 'low_stock') {
      result = result.filter((r) => r.identifierOrQuantity.isLowStock);
    } else if (filters.stockAlert === 'in_stock') {
      result = result.filter((r) => !r.identifierOrQuantity.isOutOfStock);
    }

    return searchCollection(result, searchQuery, UNIFIED_EXTRACTORS);
  }, [unifiedRecords, filters, categories, searchQuery]);

  return {
    assets,
    items,
    locations,
    categories,
    isLoading,
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    filteredRecords,
    totalRecordsCount: unifiedRecords.length,
    loadData,
  };
}
