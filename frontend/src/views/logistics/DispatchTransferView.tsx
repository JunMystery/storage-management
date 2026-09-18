import React, { useState, useEffect } from 'react';
import { Location } from '../../types';
import { api, request } from '../../lib/api';
import { useAppNavigation } from '../../context/NavigationContext';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { DispatchItemInputBar } from '../../components/logistics/DispatchItemInputBar';
import { DispatchTransferTable, TransferRow } from '../../components/logistics/DispatchTransferTable';
import { DispatchTransferHeader } from '../../components/logistics/DispatchTransferHeader';
import { ItemDisambiguationModal } from '../../components/logistics/ItemDisambiguationModal';
import { ScanNotFoundModal } from '../../components/logistics/ScanNotFoundModal';
import { TransferPrintModal } from '../../components/logistics/TransferPrintModal';
import { audioAlert } from '../../lib/audioAlert';
import { useI18n } from '../../i18n/useI18n';
import { flattenLocations } from '../../lib/locationFlattener';
import { buildDispatchCatalog, useDispatchStagedItems } from './DispatchItemRow';
import { executeBatchTransfer } from './DispatchTransferExecutor';

export const DispatchTransferView: React.FC = () => {
  const { t } = useI18n();
  const { navigateToView } = useAppNavigation();

  const [catalog, setCatalog] = useState<TransferRow[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isRedFlashing, setIsRedFlashing] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    stagedItems,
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
  } = useDispatchStagedItems(soundEnabled);

  // Missing Barcode & Disambiguation State
  const [missingCode, setMissingCode] = useState<string | null>(null);
  const [collisionState, setCollisionState] = useState<{
    isOpen: boolean;
    searchCode: string;
    candidates: TransferRow[];
  }>({
    isOpen: false,
    searchCode: '',
    candidates: [],
  });

  // Printable Document Modal State
  const [printDoc, setPrintDoc] = useState<{
    isOpen: boolean;
    transferNumber: string;
    xmlContent: string;
    printHtml: string;
  }>({
    isOpen: false,
    transferNumber: '',
    xmlContent: '',
    printHtml: '',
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
        setCatalog(buildDispatchCatalog(assets, itemsRes, flatLocs, t('transactions.origin')));
      } catch (err) {
        console.error('Failed to load dispatch catalog:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [t]);

  const handleScanNotFound = (code: string) => {
    if (soundEnabled) {
      audioAlert.playError();
    }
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

  const handleExecuteTransfer = async () => {
    if (selectedRows.length === 0) return;

    setIsSubmitting(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const res = await executeBatchTransfer(selectedRows, locations, t('transactions.relocation'));

      if (soundEnabled) {
        audioAlert.playSuccess();
      }

      setSuccessMessage(t('transactions.batchTransferCommitted', { count: res.totalItems, code: res.referenceTicket }));

      if (res.requiresDispatchNote && res.xmlContent && res.printHtml) {
        setPrintDoc({
          isOpen: true,
          transferNumber: res.referenceTicket,
          xmlContent: res.xmlContent,
          printHtml: res.printHtml,
        });
      } else {
        setTimeout(() => navigateToView('transactions'), 1500);
      }
    } catch (err: any) {
      console.error('Transfer execution failed:', err);
      if (soundEnabled) audioAlert.playError();
      setErrorMessage(err?.message || 'Transfer execution failed. Please check item stock or target locations.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`space-y-4 animate-view-fade transition-all duration-300 rounded-2xl ${isRedFlashing ? 'ring-4 ring-rose-500 shadow-2xl shadow-rose-950/60' : ''}`}>
      <DispatchTransferHeader
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
        stagedCount={stagedItems.length}
        selectedCount={selectedCount}
        isSubmitting={isSubmitting}
        onClearStaged={handleClearStaged}
        onExecuteTransfer={handleExecuteTransfer}
      />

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
        onUpdateSerials={updateSerials}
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

      {/* Printable Transfer Document Modal */}
      <TransferPrintModal
        isOpen={printDoc.isOpen}
        onClose={() => {
          setPrintDoc((prev) => ({ ...prev, isOpen: false }));
          navigateToView('transactions');
        }}
        transferNumber={printDoc.transferNumber}
        xmlContent={printDoc.xmlContent}
        printHtml={printDoc.printHtml}
      />
    </div>
  );
};
