import { useState, useCallback, useMemo } from 'react';

export interface UseBulkSelectionReturn<T = string> {
  selectedIds: Set<T>;
  selectedList: T[];
  selectedCount: number;
  isSelected: (id: T) => boolean;
  toggle: (id: T) => void;
  selectAll: (allIds: T[]) => void;
  deselectAll: () => void;
  clearSelection: () => void;
  toggleAll: (allIds: T[]) => void;
  isAllSelected: (allIds: T[]) => boolean;
  isPartiallySelected: (allIds: T[]) => boolean;
}

export function useBulkSelection<T = string>(initialSelected: T[] = []): UseBulkSelectionReturn<T> {
  const [selectedIds, setSelectedIds] = useState<Set<T>>(() => new Set(initialSelected));

  const isSelected = useCallback(
    (id: T): boolean => selectedIds.has(id),
    [selectedIds]
  );

  const toggle = useCallback((id: T) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const selectAll = useCallback((allIds: T[]) => {
    setSelectedIds(new Set(allIds));
  }, []);

  const deselectAll = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const isAllSelected = useCallback(
    (allIds: T[]): boolean => {
      if (allIds.length === 0) return false;
      return allIds.every((id) => selectedIds.has(id));
    },
    [selectedIds]
  );

  const isPartiallySelected = useCallback(
    (allIds: T[]): boolean => {
      if (allIds.length === 0) return false;
      const count = allIds.filter((id) => selectedIds.has(id)).length;
      return count > 0 && count < allIds.length;
    },
    [selectedIds]
  );

  const toggleAll = useCallback(
    (allIds: T[]) => {
      if (allIds.length === 0) return;
      const allSelected = allIds.every((id) => selectedIds.has(id));
      if (allSelected) {
        setSelectedIds((prev) => {
          const next = new Set(prev);
          allIds.forEach((id) => next.delete(id));
          return next;
        });
      } else {
        setSelectedIds((prev) => {
          const next = new Set(prev);
          allIds.forEach((id) => next.add(id));
          return next;
        });
      }
    },
    [selectedIds]
  );

  const selectedList = useMemo(() => Array.from(selectedIds), [selectedIds]);
  const selectedCount = selectedIds.size;

  return {
    selectedIds,
    selectedList,
    selectedCount,
    isSelected,
    toggle,
    selectAll,
    deselectAll,
    clearSelection,
    toggleAll,
    isAllSelected,
    isPartiallySelected,
  };
}
