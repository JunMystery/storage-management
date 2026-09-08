import { useState, useCallback } from 'react';

/**
 * Traverses a nested hierarchical tree and collects IDs of all nodes that have children.
 */
export function collectNestedExpandableIds<T>(
  nodes: T[],
  getChildren: (node: T) => T[] | undefined = (n: any) => n.children,
  getId: (node: T) => string = (n: any) => n.id
): Set<string> {
  const ids = new Set<string>();
  const traverse = (items: T[]) => {
    for (const item of items) {
      const children = getChildren(item);
      if (children && children.length > 0) {
        ids.add(getId(item));
        traverse(children);
      }
    }
  };
  traverse(nodes);
  return ids;
}

/**
 * Collects IDs from a flat list of items (e.g. locations or parent-child records).
 */
export function collectFlatExpandableIds<T>(
  items: T[],
  getId: (item: T) => string = (i: any) => i.id
): Set<string> {
  const ids = new Set<string>();
  for (const item of items) {
    ids.add(getId(item));
  }
  return ids;
}

export interface UseTreeExpansionOptions<T> {
  initialExpandedIds?: Iterable<string>;
  getId?: (node: T) => string;
  getChildren?: (node: T) => T[] | undefined;
  getAllExpandableIds?: (nodes: T[]) => Set<string>;
}

/**
 * Universal React hook to manage tree expand/collapse state across any hierarchical view.
 */
export function useTreeExpansion<T = any>(
  nodes: T[] = [],
  options?: UseTreeExpansionOptions<T>
) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(options?.initialExpandedIds || [])
  );

  const getId = options?.getId ?? ((n: any) => n.id);
  const getChildren = options?.getChildren ?? ((n: any) => n.children);

  const toggleExpand = useCallback((id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const expandAll = useCallback(() => {
    if (options?.getAllExpandableIds) {
      setExpandedIds(options.getAllExpandableIds(nodes));
    } else {
      setExpandedIds(collectNestedExpandableIds(nodes, getChildren, getId));
    }
  }, [nodes, options?.getAllExpandableIds, getChildren, getId]);

  const collapseAll = useCallback(() => {
    setExpandedIds(new Set());
  }, []);

  const isExpanded = useCallback(
    (id: string) => expandedIds.has(id),
    [expandedIds]
  );

  return {
    expandedIds,
    setExpandedIds,
    toggleExpand,
    expandAll,
    collapseAll,
    isExpanded,
  };
}
