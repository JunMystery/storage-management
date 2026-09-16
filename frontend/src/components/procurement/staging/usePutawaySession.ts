import { useState, useEffect, useMemo, useCallback } from 'react';
import { Asset, Item, Location, BatchTransferItemInput } from '../../../types';
import { api } from '../../../lib/api';
import { useI18n } from '../../../i18n/useI18n';
import { useAuth } from '../../../context/AuthContext';
import { PutawayStagedItem } from './putawayModel';
import { usePutawayDraft } from './usePutawayDraft';

export function usePutawaySession(locations: Location[], onSessionReload: () => void) {
  const { t } = useI18n();
  const { user } = useAuth();
  const operatorName = user?.full_name || user?.username || 'Operator';

  const [stagedItems, setStagedItems] = useState<PutawayStagedItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Success Modal State
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [successTxId, setSuccessTxId] = useState('');
  const [successUnits, setSuccessUnits] = useState(0);
  const [successRows, setSuccessRows] = useState(0);

  const { draftItems, isDraftLoaded, saveDraft, clearDraft } = usePutawayDraft();

  // Restore draft once loaded
  useEffect(() => {
    if (isDraftLoaded && draftItems.length > 0 && stagedItems.length === 0) {
      setStagedItems(draftItems);
    }
  }, [isDraftLoaded, draftItems]);

  const updateStagedItems = useCallback((newItems: PutawayStagedItem[]) => {
    setStagedItems(newItems);
    saveDraft(newItems);
  }, [saveDraft]);

  const locMap = useMemo(() => {
    const map = new Map<string, string>();
    locations.forEach((l) => map.set(l.id, l.name));
    return map;
  }, [locations]);

  const handleAddAsset = useCallback((asset: Asset) => {
    if (stagedItems.some((i) => i.asset_id === asset.id)) {
      setNotification({
        type: 'error',
        message: t('putaway.itemAlreadyStaged', { tag: asset.asset_tag, sn: asset.serial_number }),
      });
      return;
    }

    const locName = (asset.location_id && locMap.get(asset.location_id)) || 'Inbound Staging Buffer';
    const newItem: PutawayStagedItem = {
      id: `stg-ast-${asset.id}-${Date.now()}`,
      entity_type: 'asset',
      asset_id: asset.id,
      asset_tag: asset.asset_tag,
      serial_number: asset.serial_number,
      name: asset.model_name || asset.device_type || 'Hardware Asset',
      sku: asset.asset_tag,
      source_location_id: asset.location_id,
      source_location_name: locName,
      dest_location_id: '',
      quantity: 1,
    };

    updateStagedItems([...stagedItems, newItem]);
    setNotification(null);
  }, [stagedItems, locMap, t, updateStagedItems]);

  const handleAddConsumable = useCallback((item: Item) => {
    const existingIndex = stagedItems.findIndex((i) => i.item_id === item.id);
    if (existingIndex >= 0) {
      const copy = [...stagedItems];
      copy[existingIndex].quantity += 1;
      updateStagedItems(copy);
      return;
    }

    const newItem: PutawayStagedItem = {
      id: `stg-item-${item.id}-${Date.now()}`,
      entity_type: 'consumable',
      item_id: item.id,
      name: item.name,
      sku: item.sku,
      source_location_name: 'Inbound Staging Buffer',
      dest_location_id: '',
      quantity: 1,
    };

    updateStagedItems([...stagedItems, newItem]);
    setNotification(null);
  }, [stagedItems, updateStagedItems]);

  const handleUpdateQty = (rowId: string, qty: number) => {
    updateStagedItems(stagedItems.map((i) => (i.id === rowId ? { ...i, quantity: Math.max(1, qty) } : i)));
  };

  const handleUpdateDest = (rowId: string, destId: string) => {
    updateStagedItems(stagedItems.map((i) => (i.id === rowId ? { ...i, dest_location_id: destId } : i)));
  };

  const handleRemoveItem = (rowId: string) => {
    updateStagedItems(stagedItems.filter((i) => i.id !== rowId));
  };

  const handleApplyBatchDest = (destId: string) => {
    updateStagedItems(stagedItems.map((i) => ({ ...i, dest_location_id: destId })));
    setNotification({
      type: 'info',
      message: t('putaway.batchAppliedSuccess', { count: stagedItems.length }),
    });
  };

  const handleClearAll = () => {
    if (window.confirm(t('putaway.clearAllConfirm'))) {
      setStagedItems([]);
      clearDraft();
    }
  };

  const handleDiscardDraft = () => {
    if (window.confirm(t('putaway.discardDraftConfirm'))) {
      setStagedItems([]);
      clearDraft();
      setNotification({ type: 'info', message: t('putaway.draftCleared') });
    }
  };

  const totalUnits = useMemo(() => stagedItems.reduce((acc, i) => acc + i.quantity, 0), [stagedItems]);
  const assignedCount = useMemo(() => stagedItems.filter((i) => Boolean(i.dest_location_id)).length, [stagedItems]);

  const handleCommitTransfer = async () => {
    if (stagedItems.length === 0) return;

    const unassigned = stagedItems.filter((i) => !i.dest_location_id);
    if (unassigned.length > 0) {
      setHasAttemptedSubmit(true);
      setNotification({
        type: 'error',
        message: t('putaway.unassignedWarning', { count: unassigned.length }),
      });
      return;
    }

    try {
      setIsSubmitting(true);
      const transferItems: BatchTransferItemInput[] = stagedItems.map((item) => ({
        entity_type: item.entity_type,
        entity_id: item.entity_type === 'asset' ? item.asset_id! : item.item_id!,
        source_location_id: item.source_location_id,
        dest_location_id: item.dest_location_id,
        quantity: item.quantity,
      }));

      const res = await api.batchTransfer({
        items: transferItems,
        reason: `Putaway & Allocation Dock (by ${operatorName})`,
        performed_by: user?.id,
      });

      // Transaction ID recorded ONLY on verified success
      const txCode = res.reference_ticket || res.transfer_id;
      setSuccessTxId(txCode);
      setSuccessUnits(totalUnits);
      setSuccessRows(stagedItems.length);
      setIsSuccessOpen(true);

      setStagedItems([]);
      clearDraft();
      setHasAttemptedSubmit(false);
      setNotification(null);
      onSessionReload();
    } catch (err: any) {
      setNotification({
        type: 'error',
        message: err?.message || t('putaway.putawayError'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    stagedItems,
    isSubmitting,
    hasAttemptedSubmit,
    notification,
    setNotification,
    isSuccessOpen,
    setIsSuccessOpen,
    successTxId,
    successUnits,
    successRows,
    totalUnits,
    assignedCount,
    handleAddAsset,
    handleAddConsumable,
    handleUpdateQty,
    handleUpdateDest,
    handleRemoveItem,
    handleApplyBatchDest,
    handleClearAll,
    handleDiscardDraft,
    handleCommitTransfer,
  };
}
