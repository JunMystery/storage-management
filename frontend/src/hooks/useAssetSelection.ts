import { useState } from 'react';
import { Asset } from '../types';
import { api } from '../lib/api';
import { dialog } from '../context/DialogContext';

export function useAssetSelection(filteredAssets: Asset[], onReload: () => void) {
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>([]);
  const [showBulkStatusModal, setShowBulkStatusModal] = useState<boolean>(false);

  const toggleSelectAsset = (id: string) => {
    setSelectedAssetIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedAssetIds.length === filteredAssets.length) {
      setSelectedAssetIds([]);
    } else {
      setSelectedAssetIds(filteredAssets.map((a) => a.id));
    }
  };

  const handleDeleteAsset = async (id: string, tag: string) => {
    const ok = await dialog.confirm(`Are you sure you want to delete asset ${tag}?`, 'danger');
    if (ok) {
      try {
        await api.deleteAsset(id);
        setSelectedAssetIds((prev) => prev.filter((item) => item !== id));
        onReload();
      } catch (err: any) {
        dialog.alert(err.message || 'Failed to delete asset', 'error');
      }
    }
  };

  const handleBulkDelete = async () => {
    const ok = await dialog.confirm(
      `Are you sure you want to permanently delete ${selectedAssetIds.length} selected assets?`,
      'danger'
    );
    if (ok) {
      try {
        for (const id of selectedAssetIds) {
          await api.deleteAsset(id);
        }
        setSelectedAssetIds([]);
        onReload();
      } catch (err: any) {
        dialog.alert(err.message || 'Failed to delete some selected assets', 'error');
      }
    }
  };

  return {
    selectedAssetIds,
    setSelectedAssetIds,
    showBulkStatusModal,
    setShowBulkStatusModal,
    toggleSelectAsset,
    toggleSelectAll,
    handleDeleteAsset,
    handleBulkDelete,
  };
}
