import { Location } from '../types';

export interface TreeFilterResult {
  visibleLocations: Location[];
  matchingIds: Set<string>;
  autoExpandedIds: Set<string>;
}

/**
 * Filters location tree nodes by search query, retaining ONLY the direct
 * unbroken path from root ancestors down to matching items, hiding all
 * unrelated siblings and branches.
 */
export function filterLocationTree(locations: Location[], query: string): TreeFilterResult {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return {
      visibleLocations: locations,
      matchingIds: new Set<string>(),
      autoExpandedIds: new Set<string>(),
    };
  }

  const locMap = new Map<string, Location>();
  locations.forEach((l) => locMap.set(l.id, l));

  const matchingIds = new Set<string>();
  const visibleIds = new Set<string>();
  const autoExpandedIds = new Set<string>();

  // 1. Find all directly matching nodes
  locations.forEach((loc) => {
    const nameMatch = loc.name.toLowerCase().includes(trimmed);
    const codeMatch = (loc.code || '').toLowerCase().includes(trimmed);
    const barcodeMatch = (loc.barcode || '').toLowerCase().includes(trimmed);
    const typeMatch = loc.location_type.toLowerCase() === trimmed;

    if (nameMatch || codeMatch || barcodeMatch || typeMatch) {
      matchingIds.add(loc.id);
      visibleIds.add(loc.id);
    }
  });

  // 2. Trace and include all direct ancestors up to the root (with cycle protection)
  matchingIds.forEach((id) => {
    let curr = locMap.get(id);
    const visited = new Set<string>([id]);
    while (curr && curr.parent_id) {
      if (visited.has(curr.parent_id)) {
        break; // Cycle detected, break to avoid infinite loop
      }
      visited.add(curr.parent_id);
      const parent = locMap.get(curr.parent_id);
      if (parent) {
        visibleIds.add(parent.id);
        autoExpandedIds.add(parent.id);
        curr = parent;
      } else {
        break;
      }
    }
  });

  // 3. Keep original hierarchical ordering of nodes
  const visibleLocations = locations.filter((l) => visibleIds.has(l.id));

  return {
    visibleLocations,
    matchingIds,
    autoExpandedIds,
  };
}
