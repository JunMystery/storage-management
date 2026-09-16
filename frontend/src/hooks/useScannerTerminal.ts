import { useState, useEffect } from 'react';
import { useBarcodeScanner } from './useBarcodeScanner';
import { request, api } from '../lib/api';
import { Asset, Location, CycleCount } from '../types';
import { useI18n } from '../i18n/useI18n';
import { dialog } from '../context/DialogContext';
import {
  playSuccessChime,
  playWarningChime,
  playErrorBuzz,
  triggerHaptic,
} from '../utils/audioHaptic';
import { ScanEvent } from '../components/scanner/ScannerHistoryTelemetry';

export type ScannerMode = 'inspector' | 'relocate' | 'mount' | 'audit';

export const useScannerTerminal = () => {
  const { t } = useI18n();
  const [mode, setMode] = useState<ScannerMode>('inspector');
  const [scanHistory, setScanHistory] = useState<ScanEvent[]>([]);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(true);
  const [isHapticEnabled, setIsHapticEnabled] = useState<boolean>(true);

  // Inspector State
  const [inspectedAsset, setInspectedAsset] = useState<Asset | null>(null);
  const [inspectedLocation, setInspectedLocation] = useState<Location | null>(null);
  const [drawerAsset, setDrawerAsset] = useState<Asset | null>(null);

  // Relocate State
  const [relocateSource, setRelocateSource] = useState<Location | null>(null);
  const [relocateAsset, setRelocateAsset] = useState<Asset | null>(null);
  const [relocateDest, setRelocateDest] = useState<Location | null>(null);
  const [isRelocating, setIsRelocating] = useState<boolean>(false);

  // Mount State
  const [mountRack, setMountRack] = useState<Location | null>(null);
  const [mountSlot, setMountSlot] = useState<number>(1);
  const [mountAsset, setMountAsset] = useState<Asset | null>(null);
  const [isMounting, setIsMounting] = useState<boolean>(false);

  // Audit State
  const [audits, setAudits] = useState<CycleCount[]>([]);
  const [selectedAuditId, setSelectedAuditId] = useState<string>('');
  const [auditScanCount, setAuditScanCount] = useState<number>(0);
  const [lastAuditCode, setLastAuditCode] = useState<string | null>(null);

  useEffect(() => {
    api.listAudits('in_progress').then((res) => {
      const list = res || [];
      setAudits(list);
      if (list.length > 0) setSelectedAuditId(list[0].id);
    }).catch(() => {});
  }, []);

  const addHistory = (event: Omit<ScanEvent, 'id' | 'time'>) => {
    setScanHistory((prev) => [
      {
        id: Math.random().toString(),
        time: new Date().toLocaleTimeString(),
        ...event,
      },
      ...prev,
    ]);
  };

  const handleBarcodeScanned = async (code: string) => {
    try {
      if (mode === 'inspector') {
        try {
          const asset = await request<Asset>(`/api/v1/assets/barcode/${encodeURIComponent(code)}`);
          playSuccessChime(isSoundEnabled);
          triggerHaptic(isHapticEnabled);
          setInspectedAsset(asset);
          setInspectedLocation(null);
          addHistory({
            code,
            type: t('scanner.serializedAsset'),
            details: `${asset.manufacturer} ${asset.model_name} (${asset.asset_tag})`,
            success: true,
            entityType: 'asset',
            entityId: asset.id,
          });
          return;
        } catch {
          // Not asset, check location
        }

        const loc = await request<Location>(`/api/v1/locations/barcode/${encodeURIComponent(code)}`);
        playSuccessChime(isSoundEnabled);
        triggerHaptic(isHapticEnabled);
        setInspectedLocation(loc);
        setInspectedAsset(null);
        addHistory({
          code,
          type: t('scanner.locationNode'),
          details: `${loc.name} (${loc.name_path})`,
          success: true,
          entityType: 'location',
          entityId: loc.id,
        });
        return;
      }

      if (mode === 'relocate') {
        if (!relocateSource) {
          const loc = await request<Location>(`/api/v1/locations/barcode/${encodeURIComponent(code)}`);
          playSuccessChime(isSoundEnabled);
          triggerHaptic(isHapticEnabled);
          setRelocateSource(loc);
          addHistory({ code, type: t('scanner.sourceLocation'), details: loc.name, success: true });
          return;
        }
        if (!relocateAsset) {
          const asset = await request<Asset>(`/api/v1/assets/barcode/${encodeURIComponent(code)}`);
          playSuccessChime(isSoundEnabled);
          triggerHaptic(isHapticEnabled);
          setRelocateAsset(asset);
          addHistory({ code, type: t('scanner.targetAsset'), details: asset.asset_tag, success: true });
          return;
        }
        if (!relocateDest) {
          const loc = await request<Location>(`/api/v1/locations/barcode/${encodeURIComponent(code)}`);
          playSuccessChime(isSoundEnabled);
          triggerHaptic(isHapticEnabled);
          setRelocateDest(loc);
          addHistory({ code, type: t('scanner.destinationLocation'), details: loc.name, success: true });
          return;
        }
      }

      if (mode === 'mount') {
        if (!mountRack) {
          const loc = await request<Location>(`/api/v1/locations/barcode/${encodeURIComponent(code)}`);
          playSuccessChime(isSoundEnabled);
          triggerHaptic(isHapticEnabled);
          setMountRack(loc);
          addHistory({ code, type: t('scanner.targetRack'), details: loc.name, success: true });
          return;
        }
        if (!mountAsset) {
          const asset = await request<Asset>(`/api/v1/assets/barcode/${encodeURIComponent(code)}`);
          playSuccessChime(isSoundEnabled);
          triggerHaptic(isHapticEnabled);
          setMountAsset(asset);
          addHistory({ code, type: t('scanner.targetAsset'), details: asset.asset_tag, success: true });
          return;
        }
      }

      if (mode === 'audit') {
        if (!selectedAuditId) {
          playWarningChime(isSoundEnabled);
          alert(t('scanner.noActiveAuditWarning'));
          return;
        }
        await api.recordAuditScan(selectedAuditId, code);
        playSuccessChime(isSoundEnabled);
        triggerHaptic(isHapticEnabled);
        setAuditScanCount((c) => c + 1);
        setLastAuditCode(code);
        addHistory({ code, type: 'Audit Count', details: t('scanner.recordScanSuccess'), success: true });
        return;
      }
    } catch {
      playErrorBuzz(isSoundEnabled);
      triggerHaptic(isHapticEnabled, [50, 50, 50]);
      addHistory({
        code,
        type: t('scanner.unregisteredBarcode'),
        details: t('scanner.scanNotFound'),
        success: false,
      });
    }
  };

  useBarcodeScanner({ onScan: handleBarcodeScanned });

  const executeRelocate = async () => {
    if (!relocateAsset || !relocateDest) return;
    try {
      setIsRelocating(true);
      await api.relocateAsset(relocateAsset.id, {
        dest_location_id: relocateDest.id,
        reason: 'Floor scanner 3-step transfer',
      });
      playSuccessChime(isSoundEnabled);
      triggerHaptic(isHapticEnabled);
      dialog.alert(t('scanner.relocateSuccess'), 'success');
      setRelocateSource(null);
      setRelocateAsset(null);
      setRelocateDest(null);
    } catch (err: any) {
      playErrorBuzz(isSoundEnabled);
      dialog.alert(err.message || 'Relocation failed', 'error');
    } finally {
      setIsRelocating(false);
    }
  };

  const executeMount = async () => {
    if (!mountRack || !mountAsset) return;
    try {
      setIsMounting(true);
      await api.mountAsset(mountAsset.id, {
        rack_location_id: mountRack.id,
        rack_unit_start: mountSlot,
      });
      playSuccessChime(isSoundEnabled);
      triggerHaptic(isHapticEnabled);
      dialog.alert(t('scanner.mountSuccess'), 'success');
      setMountAsset(null);
    } catch (err: any) {
      playErrorBuzz(isSoundEnabled);
      dialog.alert(err.message || 'Mount failed', 'error');
    } finally {
      setIsMounting(false);
    }
  };

  const handleSelectHistoryEvent = async (event: ScanEvent) => {
    if (event.entityType === 'asset' && event.entityId) {
      try {
        const asset = await request<Asset>(`/api/v1/assets/${event.entityId}`);
        setDrawerAsset(asset);
      } catch {}
    }
  };

  const exportHistory = () => {
    const json = JSON.stringify(scanHistory, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scan-history-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return {
    mode,
    setMode,
    scanHistory,
    setScanHistory,
    isCameraActive,
    setIsCameraActive,
    isSoundEnabled,
    setIsSoundEnabled,
    isHapticEnabled,
    setIsHapticEnabled,
    inspectedAsset,
    setInspectedAsset,
    inspectedLocation,
    setInspectedLocation,
    drawerAsset,
    setDrawerAsset,
    relocateSource,
    setRelocateSource,
    relocateAsset,
    setRelocateAsset,
    relocateDest,
    setRelocateDest,
    isRelocating,
    mountRack,
    setMountRack,
    mountSlot,
    setMountSlot,
    mountAsset,
    setMountAsset,
    isMounting,
    audits,
    selectedAuditId,
    setSelectedAuditId,
    auditScanCount,
    lastAuditCode,
    handleBarcodeScanned,
    executeRelocate,
    executeMount,
    handleSelectHistoryEvent,
    exportHistory,
  };
};
