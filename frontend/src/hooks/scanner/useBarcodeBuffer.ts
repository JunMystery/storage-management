import { useState } from 'react';
import { request } from '../../lib/api';
import { Asset } from '../../types';
import {
  playSuccessChime,
  playWarningChime,
  playErrorBuzz,
  triggerHaptic,
} from '../../utils/audioHaptic';
import { ScanEvent } from '../../components/scanner/ScannerHistoryTelemetry';

export const useBarcodeBuffer = () => {
  const [scanHistory, setScanHistory] = useState<ScanEvent[]>([]);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(true);
  const [isHapticEnabled, setIsHapticEnabled] = useState<boolean>(true);
  const [drawerAsset, setDrawerAsset] = useState<Asset | null>(null);

  const notifySuccess = () => {
    playSuccessChime(isSoundEnabled);
    triggerHaptic(isHapticEnabled);
  };

  const notifyWarning = () => {
    playWarningChime(isSoundEnabled);
  };

  const notifyError = () => {
    playErrorBuzz(isSoundEnabled);
    triggerHaptic(isHapticEnabled, [50, 50, 50]);
  };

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
    scanHistory,
    setScanHistory,
    isCameraActive,
    setIsCameraActive,
    isSoundEnabled,
    setIsSoundEnabled,
    isHapticEnabled,
    setIsHapticEnabled,
    drawerAsset,
    setDrawerAsset,
    notifySuccess,
    notifyWarning,
    notifyError,
    addHistory,
    handleSelectHistoryEvent,
    exportHistory,
  };
};
