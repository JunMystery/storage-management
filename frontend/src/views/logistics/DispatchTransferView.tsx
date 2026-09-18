import React, { useState, useEffect } from 'react';
import { Asset, Item, Location } from '../../types';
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

  // Missing Barcode & Disambiguation State
  const [missingCode, setMissingCode] = useState<string | null>(null);
  const [collisionState, setCollisionState] = useState<{ isOpen: boolean; searchCode: string; candidates: TransferRow[] }>({
    isOpen: false,
    searchCode: '',
    candidates: [],
  });

  // Printable Document Modal State
  const [printDoc, setPrintDoc] = useState<{ isOpen: boolean; transferNumber: string; xmlContent: string; printHtml: string }>({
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
          serial_numbers: r.type === 'consumable' && r.serial_numbers && r.serial_numbers.length > 0 ? r.serial_numbers : undefined,
        })),
        reason: t('transactions.relocation'),
      });

      if (soundEnabled) {
        audioAlert.playSuccess();
      }

      setSuccessMessage(t('transactions.batchTransferCommitted', { count: res.total_items, code: res.reference_ticket }));

      if (res.requires_dispatch_note && res.transfer_id) {
        try {
          const docData = await request<{ xml_content: string; print_html: string }>(`/api/v1/transfers/${res.transfer_id}/document`);
          setPrintDoc({ isOpen: true, transferNumber: res.reference_ticket, xmlContent: docData.xml_content, printHtml: docData.print_html });
        } catch {
          setTimeout(() => navigateToView('transactions'), 1500);
        }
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
