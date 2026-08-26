/**
 * Unified Tokenized Search Engine
 * Provides high-performance, multi-field, tokenized substring search across collections.
 */

export type FieldExtractor<T> = (item: T) => any;

/**
 * Normalizes text for matching by trimming and lowercasing.
 */
export function normalizeSearchTerm(term: string): string {
  return term.trim().toLowerCase();
}

/**
 * Recursively flattens an extracted value into a searchable string array.
 */
function flattenSearchValues(val: any, out: string[] = []): string[] {
  if (val === null || val === undefined) return out;
  if (typeof val === 'string') {
    out.push(val.toLowerCase());
  } else if (typeof val === 'number' || typeof val === 'boolean') {
    out.push(String(val).toLowerCase());
  } else if (Array.isArray(val)) {
    for (const item of val) {
      flattenSearchValues(item, out);
    }
  } else if (typeof val === 'object') {
    for (const k of Object.keys(val)) {
      flattenSearchValues(val[k], out);
    }
  }
  return out;
}

/**
 * Tests whether an item's extracted searchable text matches all query tokens.
 */
export function matchesQuery<T>(item: T, query: string, extractors: FieldExtractor<T>[]): boolean {
  const q = normalizeSearchTerm(query);
  if (!q) return true;

  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  // Extract all searchable strings from item
  const searchCorpus: string[] = [];
  for (const extractor of extractors) {
    try {
      flattenSearchValues(extractor(item), searchCorpus);
    } catch {
      // Ignore individual extractor errors
    }
  }

  const combinedCorpus = searchCorpus.join(' ');

  // All tokens must be present in the item's corpus (AND match)
  return tokens.every((token) => combinedCorpus.includes(token));
}

/**
 * Filter a collection using tokenized multi-field matching.
 */
export function searchCollection<T>(
  items: T[],
  query: string,
  extractors: FieldExtractor<T>[]
): T[] {
  if (!query || !query.trim()) return items;
  return items.filter((item) => matchesQuery(item, query, extractors));
}
