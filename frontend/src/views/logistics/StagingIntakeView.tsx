import React, { useState, useEffect, useCallback } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { Asset, Item, Location } from '../../types';
import { api } from '../../lib/api';
import { useAppNavigation } from '../../context/NavigationContext';
import { StagingDockHeader } from '../../components/procurement/staging/StagingDockHeader';
import { PutawayScanInput } from '../../components/procurement/staging/PutawayScanInput';
import { PutawayStagingTable } from '../../components/procurement/staging/PutawayStagingTable';
import { PutawaySummaryFooter } from '../../components/procurement/staging/PutawaySummaryFooter';
import { AssetDisambiguationModal } from '../../components/procurement/staging/AssetDisambiguationModal';
import { PutawaySuccessModal } from '../../components/procurement/staging/PutawaySuccessModal';
import { usePutawaySession } from '../../components/procurement/staging/usePutawaySession';

export const StagingIntakeView: React.FC = () => {
  const { navigateToView } = useAppNavigation();

  const [assets, setAssets] = useState<Asset[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Disambiguation Modal State
  const [isDisambiguateOpen, setIsDisambiguateOpen] = useState(false);
  const [disambiguateCandidates, setDisambiguateCandidates] = useState<Asset[]>([]);
  const [disambiguateSn, setDisambiguateSn] = useState('');

  // Load Master Data
  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [assetsRes, itemsRes, locsRes] = await Promise.all([
        api.listAssets().catch(() => []),
        api.listItems().catch(() => []),
        api.listLocations().catch(() => []),
      ]);
      setAssets(assetsRes || []);
      setItems(itemsRes || []);
      setLocations(locsRes || []);
    } catch {
      // Handled in view
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const {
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
  } = usePutawaySession(locations, loadData);

  const handleDisambiguateSerials = (candidates: Asset[], sn: string) => {
    setDisambiguateCandidates(candidates);
    setDisambiguateSn(sn);
    setIsDisambiguateOpen(true);
  };

  const handleSelectCandidate = (asset: Asset) => {
    setIsDisambiguateOpen(false);
    handleAddAsset(asset);
  };

  return (
    <div className="space-y-4 animate-view-fade">
      <StagingDockHeader
        isLoading={isLoading}
        onRefresh={loadData}
        onBack={() => navigateToView('procurement')}
        draftCount={stagedItems.length}
        onDiscardDraft={handleDiscardDraft}
      />

      {notification && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between text-xs animate-in fade-in duration-200 ${
            notification.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : notification.type === 'error'
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
              : 'bg-sky-500/10 border-sky-500/30 text-sky-400'
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="text-slate-400 hover:text-foreground ml-2"
          >
            ✕
          </button>
        </div>
      )}

      <PutawayScanInput
        assets={assets}
        items={items}
        onAddAsset={handleAddAsset}
        onAddConsumable={handleAddConsumable}
        onDisambiguateSerials={handleDisambiguateSerials}
        onNotify={(msg: string, type: 'error' | 'success' | 'info') => setNotification({ type: type === 'info' ? 'error' : type, message: msg })}
      />

      <PutawayStagingTable
        items={stagedItems}
        locations={locations}
        onUpdateQty={handleUpdateQty}
        onUpdateDest={handleUpdateDest}
        onRemoveItem={handleRemoveItem}
        onApplyBatchDest={handleApplyBatchDest}
        hasAttemptedSubmit={hasAttemptedSubmit}
      />

      <PutawaySummaryFooter
        totalRows={stagedItems.length}
        totalUnits={totalUnits}
        assignedCount={assignedCount}
        isSubmitting={isSubmitting}
        onClearAll={handleClearAll}
        onCommit={handleCommitTransfer}
      />

      <AssetDisambiguationModal
        isOpen={isDisambiguateOpen}
        onClose={() => setIsDisambiguateOpen(false)}
        serialNumber={disambiguateSn}
        candidates={disambiguateCandidates}
        locations={locations}
        onSelectCandidate={handleSelectCandidate}
      />

      <PutawaySuccessModal
        isOpen={isSuccessOpen}
        onClose={() => setIsSuccessOpen(false)}
        transactionId={successTxId}
        totalUnits={successUnits}
        totalRows={successRows}
      />
    </div>
  );
};
