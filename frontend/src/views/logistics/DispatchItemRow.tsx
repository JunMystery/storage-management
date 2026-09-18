import { useState } from 'react';
import { Asset, Item, Location } from '../../types';
import { TransferRow } from '../../components/logistics/DispatchTransferTable';
import { audioAlert } from '../../lib/audioAlert';

export const buildDispatchCatalog = (
  assets: Asset[],
  itemsRes: Item[],
  flatLocs: Location[],
  originLabel: string
): TransferRow[] => {
  const rows: TransferRow[] = [];

  if (assets && assets.length > 0) {
    assets.forEach((a: Asset) => {
      rows.push({
        id: a.id,
        entityId: a.id,
        type: 'asset',
        identifier: a.asset_tag,
        name: `${a.manufacturer || ''} ${a.model_name || 'Hardware Asset'}`.trim(),
        originLocation: a.location_id || originLabel,
        availableStock: 1,
        unit: 'unit',
        selected: true,
        transferQty: 1,
        destinationLocationId: flatLocs[0]?.id || '',
      });
    });
  }

  if (itemsRes && itemsRes.length > 0) {
    itemsRes.forEach((i: Item) => {
      rows.push({
        id: i.id,
        entityId: i.id,
        type: 'consumable',
        identifier: i.sku,
        name: i.name,
        originLocation: originLabel,
        availableStock: i.total_on_hand || 100,
        unit: i.unit_of_measure || 'units',
        selected: true,
        transferQty: 1,
        destinationLocationId: flatLocs[1]?.id || flatLocs[0]?.id || '',
      });
    });
  }

  return rows;
};

export const useDispatchStagedItems = (soundEnabled: boolean) => {
  const [stagedItems, setStagedItems] = useState<TransferRow[]>([]);

  const handleStageItem = (item: TransferRow) => {
    if (soundEnabled) {
      audioAlert.playSuccess();
    }
    setStagedItems((prev) => [item, ...prev]);
  };

  const toggleSelect = (id: string) => {
    setStagedItems((prev) =>
      prev.map((row) => (row.id === id ? { ...row, selected: !row.selected } : row))
    );
  };

  const handleSelectAll = (select: boolean) => {
    setStagedItems((prev) => prev.map((row) => ({ ...row, selected: select })));
  };

  const handleApplyBulkDestination = (destId: string) => {
    setStagedItems((prev) =>
      prev.map((row) => (row.selected ? { ...row, destinationLocationId: destId } : row))
    );
  };

  const updateDestination = (id: string, locId: string) => {
    setStagedItems((prev) =>
      prev.map((row) => (row.id === id ? { ...row, destinationLocationId: locId } : row))
    );
  };

  const updateQty = (id: string, qty: number) => {
    setStagedItems((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const validQty = Math.max(1, Math.min(qty, row.availableStock || 99999));
        return { ...row, transferQty: validQty };
      })
    );
  };

  const handleRemoveRow = (id: string) => {
    setStagedItems((prev) => prev.filter((r) => r.id !== id));
  };

  const updateSerials = (id: string, serials: string[]) => {
    setStagedItems((prev) =>
      prev.map((row) => (row.id === id ? { ...row, serial_numbers: serials } : row))
    );
  };

  const handleClearStaged = () => {
    setStagedItems([]);
  };

  const selectedRows = stagedItems.filter((i) => i.selected);
  const selectedCount = selectedRows.length;

  return {
    stagedItems,
    setStagedItems,
    handleStageItem,
    toggleSelect,
    handleSelectAll,
    handleApplyBulkDestination,
    updateDestination,
    updateQty,
    handleRemoveRow,
    updateSerials,
    handleClearStaged,
    selectedRows,
    selectedCount,
  };
};
