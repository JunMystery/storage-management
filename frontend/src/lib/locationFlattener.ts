import { Location } from '../types';

/**
 * Recursively flattens a hierarchical location tree into a flat array.
 */
export function flattenLocations(locs: Location[]): Location[] {
  const result: Location[] = [];
  const walk = (items: Location[]) => {
    for (const item of items) {
      result.push(item);
      if (item.children && item.children.length > 0) {
        walk(item.children);
      }
    }
  };
  walk(locs);
  return result;
}
