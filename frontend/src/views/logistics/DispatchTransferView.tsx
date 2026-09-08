import React, { useState, useEffect } from 'react';
import { Asset, Item, Location } from '../../types';
import { api, request } from '../../lib/api';
import { useAppNavigation } from '../../context/NavigationContext';
import { ArrowRightLeft, CheckCircle2, RefreshCw, AlertCircle, Volume2, VolumeX, Trash2 } from 'lucide-react';
import { DispatchItemInputBar } from '../../components/logistics/DispatchItemInputBar';
import { DispatchTransferTable, TransferRow } from '../../components/logistics/DispatchTransferTable';
import { ItemDisambiguationModal } from '../../components/logistics/ItemDisambiguationModal';
import { ScanNotFoundModal } from '../../components/logistics/ScanNotFoundModal';
import { audioAlert } from '../../lib/audioAlert';
import { useI18n } from '../../i18n/useI18n';

function flattenLocations(locs: Location[]): Location[] {
  const result: Location[] = [];
  function recurse(list: Location[]) {
    for (const l of list) {
      result.push(l);
      if (l.children && l.children.length > 0) {
        recurse(l.children);
      }
    }
  }
  recurse(locs);
  return result;
}

export const DispatchTransferView: React.FC = () => {
  const { t } = useI18n();
  const { navigateToView } = useAppNavigation();
  const [catalog, setCatalog] = useState<TransferRow[]>([]);
  const [stagedItems, setStagedItems] = useState<TransferRow[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isRedFlashing, setIsRedFlashing] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Missing Barcode Modal State
  const [missingCode, setMissingCode] = useState<string | null>(null);

  // Disambiguation Modal State
  const [collisionState, setCollisionState] = useState<{
    isOpen: boolean;
    searchCode: string;
    candidates: TransferRow[];
  }>({
    isOpen: false,
    searchCode: '',
    candidates: [],
  });

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [assets, itemsRes, locTree] = await Promise.all([
          api.listAssets().catch(() => []),
          api.listItems().catch(() => []),
          request<Location[]>('/api/v1/locations/tree').catch(() => []),
        ]);

        const flatLocs = flattenLocations(locTree || []);
        setLocations(flatLocs);

        const rows: TransferRow[] = [];

        if (assets && assets.length > 0) {
          assets.forEach((a: Asset) => {
            rows.push({
              id: a.id,
              entityId: a.id,
              type: 'asset',
              identifier: a.asset_tag,
              name: `${a.manufacturer || ''} ${a.model_name || 'Hardware Asset'}`.trim(),
              originLocation: a.location_id || t('transactions.origin'),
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
              originLocation: t('transactions.origin'),
              availableStock: i.total_on_hand || 100,
              unit: i.unit_of_measure || 'units',
              selected: true,
              transferQty: 1,
              destinationLocationId: flatLocs[1]?.id || flatLocs[0]?.id || '',
            });
          });
        }

        setCatalog(rows);
      } catch (err) {
        console.error('Failed to load dispatch catalog:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleStageItem = (item: TransferRow) => {
    if (soundEnabled) {
      audioAlert.playSuccess();
    }
    setStagedItems((prev) => [item, ...prev]);
  };

  const handleScanNotFound = (code: string) => {
    if (soundEnabled) {
      audioAlert.playError();
    }
    // Visual red border flash on scanner failure
    setIsRedFlashing(true);
    setTimeout(() => setIsRedFlashing(false), 800);
    setMissingCode(code);
  };

  const handleCollisionDetected = (code: string, candidates: TransferRow[]) => {
    setCollisionState({
      isOpen: true,
      searchCode: code,
      candidates,
    });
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

  const handleClearStaged = () => {
    setStagedItems([]);
  };

  const selectedRows = stagedItems.filter((i) => i.selected);
  const selectedCount = selectedRows.length;

  const handleExecuteTransfer = async () => {
    if (selectedRows.length === 0) return;

    setIsSubmitting(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      // Execute as a single atomic batch relocation under one transaction ID
      const res = await api.batchTransfer({
        items: selectedRows.map((r) => ({
          entity_type: r.type,
          entity_id: r.entityId || r.id,
          dest_location_id: r.destinationLocationId || locations[0]?.id || '',
          quantity: r.type === 'asset' ? 1 : r.transferQty,
        })),
        reason: t('transactions.relocation'),
      });

      if (soundEnabled) {
        audioAlert.playSuccess();
      }

      setSuccessMessage(t('transactions.batchTransferCommitted', {
        count: res.total_items,
        code: res.reference_ticket,
      }));

      setTimeout(() => {
        navigateToView('transactions');
      }, 1500);
    } catch (err: any) {
      console.error('Transfer execution failed:', err);
      if (soundEnabled) {
        audioAlert.playError();
      }
      setErrorMessage(err?.message || 'Transfer execution failed. Please check item stock or target locations.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`space-y-4 animate-view-fade transition-all duration-300 rounded-2xl ${isRedFlashing ? 'ring-4 ring-rose-500 shadow-2xl shadow-rose-950/60' : ''}`}>
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-2xl p-4 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
            <ArrowRightLeft className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-foreground">{t('transactions.relocationCenter')}</h1>
            <p className="text-xs text-slate-400">
              {t('transactions.relocationSubtitle')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Sound Mute/Unmute Toggle */}
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${soundEnabled ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-surface-elevated border-border text-slate-500'}`}
            title={soundEnabled ? t('transactions.soundAlertEnabled') : t('transactions.soundAlertDisabled')}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {stagedItems.length > 0 && (
            <button
              type="button"
              onClick={handleClearStaged}
              className="p-2 rounded-xl border border-border bg-surface-elevated text-slate-400 hover:text-rose-400 hover:border-rose-500/30 transition text-xs flex items-center gap-1"
              title={t('transactions.clearStaged')}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={handleExecuteTransfer}
            disabled={selectedCount === 0 || isSubmitting}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-900/30 transition active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            <span>{t('transactions.commitRelocation')} ({selectedCount})</span>
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center gap-2 animate-modal-pop">
          <CheckCircle2 className="w-4 h-4" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 flex items-center gap-2 animate-modal-pop">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Smart ComboBox & Barcode Scanner Toolbar */}
      <DispatchItemInputBar
        catalog={catalog}
        locations={locations}
        onStageItem={handleStageItem}
        onCollisionDetected={handleCollisionDetected}
        onScanNotFound={handleScanNotFound}
      />

      {/* Staged Transfer Table */}
      <DispatchTransferTable
        items={stagedItems}
        locations={locations}
        isLoading={isLoading}
        onToggleSelect={toggleSelect}
        onSelectAll={handleSelectAll}
        onApplyBulkDestination={handleApplyBulkDestination}
        onUpdateDestination={updateDestination}
        onUpdateQty={updateQty}
        onRemoveRow={handleRemoveRow}
      />

      {/* Missing Barcode Error Modal */}
      <ScanNotFoundModal
        isOpen={Boolean(missingCode)}
        scannedCode={missingCode || ''}
        onClose={() => setMissingCode(null)}
      />

      {/* Collision Disambiguation Dialog */}
      {collisionState.isOpen && (
        <ItemDisambiguationModal
          isOpen={true}
          onClose={() => setCollisionState((prev) => ({ ...prev, isOpen: false }))}
          searchCode={collisionState.searchCode}
          candidates={collisionState.candidates}
          onSelectCandidate={handleStageItem}
        />
      )}
    </div>
  );
};
