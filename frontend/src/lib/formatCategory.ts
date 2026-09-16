/**
 * Extract the current designated leaf category name from a hierarchical category path or name.
 * Prevents displaying full hierarchical routes (e.g. "Network & Telecom > Switch" -> "Switch").
 */
export function getLeafCategory(pathOrName?: string | null): string {
  if (!pathOrName) return '';
  const segments = pathOrName.split(/[>/]/).map((s) => s.trim()).filter(Boolean);
  return segments.length > 0 ? segments[segments.length - 1] : pathOrName.trim();
}
