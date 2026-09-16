import React from 'react';
import { useScannerTerminal } from '../hooks/useScannerTerminal';
import { useI18n } from '../i18n/useI18n';
import { playSuccessChime } from '../utils/audioHaptic';
import { CameraScannerViewfinder } from '../components/scanner/CameraScannerViewfinder';
import { ManualBarcodeBar } from '../components/scanner/ManualBarcodeBar';
import { ScannerModeInspector } from '../components/scanner/ScannerModeInspector';
import { ScannerModeRelocate } from '../components/scanner/ScannerModeRelocate';
import { ScannerModeMount } from '../components/scanner/ScannerModeMount';
import { ScannerModeAudit } from '../components/scanner/ScannerModeAudit';
import { ScannerHistoryTelemetry } from '../components/scanner/ScannerHistoryTelemetry';
import { AssetDetailDrawer } from '../components/AssetDetailDrawer';
import { ScanLine, Search, ArrowRightLeft, Layers, ClipboardCheck, Volume2 } from 'lucide-react';

export const ScannerView: React.FC = () => {
  const { t } = useI18n();
  const {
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
  } = useScannerTerminal();

  return (
    <div className="space-y-4">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-surface border border-border rounded-xl p-4 shadow-md">
        <div className="flex items-center space-x-3">
          <div className="bg-emerald-500/10 border border-emerald-500/30 p-2 rounded-xl text-emerald-400">
            <ScanLine className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground tracking-tight">{t('scanner.title')}</h2>
            <span className="text-xs text-slate-400">{t('scanner.subtitle')}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-surface-elevated p-1 rounded-xl border border-border flex text-xs">
            <button
              onClick={() => setMode('inspector')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition ${
                mode === 'inspector' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-400 hover:text-foreground'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>{t('scanner.modeInspector')}</span>
            </button>
            <button
              onClick={() => setMode('relocate')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition ${
                mode === 'relocate' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-400 hover:text-foreground'
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>{t('scanner.modeRelocate')}</span>
            </button>
            <button
              onClick={() => setMode('mount')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition ${
                mode === 'mount' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-400 hover:text-foreground'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{t('scanner.modeMount')}</span>
            </button>
            <button
              onClick={() => setMode('audit')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition ${
                mode === 'audit' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-400 hover:text-foreground'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>{t('scanner.modeAudit')}</span>
            </button>
          </div>

          <button
            onClick={() => playSuccessChime(true)}
            className="flex items-center space-x-1.5 text-xs text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-3 py-1.5 rounded-xl font-mono active:scale-95 transition"
            title={t('scanner.testChime')}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{t('scanner.chime')}</span>
          </button>
        </div>
      </div>

      {/* Viewfinder HUD & Telemetry Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3 space-y-3">
          <CameraScannerViewfinder
            isActive={isCameraActive}
            onToggle={() => setIsCameraActive((prev) => !prev)}
            onScan={handleBarcodeScanned}
          />
          <ManualBarcodeBar onScan={handleBarcodeScanned} />
        </div>

        <div className="lg:col-span-2">
          <ScannerHistoryTelemetry
            scanHistory={scanHistory}
            isSoundEnabled={isSoundEnabled}
            isHapticEnabled={isHapticEnabled}
            onToggleSound={() => setIsSoundEnabled((prev) => !prev)}
            onToggleHaptic={() => setIsHapticEnabled((prev) => !prev)}
            onClearHistory={() => setScanHistory([])}
            onExportHistory={exportHistory}
            onSelectEvent={handleSelectHistoryEvent}
          />
        </div>
      </div>

      {/* Active Operational Workflow Panel */}
      {mode === 'inspector' && (
        <ScannerModeInspector
          inspectedAsset={inspectedAsset}
          inspectedLocation={inspectedLocation}
          onOpenAssetDrawer={(asset) => setDrawerAsset(asset)}
          onClear={() => {
            setInspectedAsset(null);
            setInspectedLocation(null);
          }}
        />
      )}

      {mode === 'relocate' && (
        <ScannerModeRelocate
          sourceLocation={relocateSource}
          targetAsset={relocateAsset}
          destinationLocation={relocateDest}
          isExecuting={isRelocating}
          onReset={() => {
            setRelocateSource(null);
            setRelocateAsset(null);
            setRelocateDest(null);
          }}
          onConfirm={executeRelocate}
        />
      )}

      {mode === 'mount' && (
        <ScannerModeMount
          targetRack={mountRack}
          selectedU={mountSlot}
          targetAsset={mountAsset}
          isExecuting={isMounting}
          onSelectU={setMountSlot}
          onReset={() => {
            setMountRack(null);
            setMountAsset(null);
          }}
          onConfirm={executeMount}
        />
      )}

      {mode === 'audit' && (
        <ScannerModeAudit
          audits={audits}
          selectedAuditId={selectedAuditId}
          onSelectAuditId={setSelectedAuditId}
          auditScanCount={auditScanCount}
          lastScannedCode={lastAuditCode}
        />
      )}

      {/* Asset Details Drawer */}
      <AssetDetailDrawer
        asset={drawerAsset}
        onClose={() => setDrawerAsset(null)}
      />
    </div>
  );
};
