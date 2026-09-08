import React, { useState } from 'react';
import { useBarcodeScanner } from '../hooks/useBarcodeScanner';
import { ScanLine, CheckCircle2, AlertOctagon, Volume2, Sparkles, Layers, Search } from 'lucide-react';
import { request } from '../lib/api';
import { Asset, Location } from '../types';
import { useI18n } from '../i18n/useI18n';

interface ScanEvent {
  id: string;
  time: string;
  code: string;
  type: string;
  details: string;
  success: boolean;
}

export const ScannerView: React.FC = () => {
  const { t } = useI18n();
  const [scanHistory, setScanHistory] = useState<ScanEvent[]>([]);
  const [mode, setMode] = useState<'auto' | 'audit' | 'query'>('auto');

  // Web Audio API feedback synthesizer
  const playSound = (success: boolean) => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (success) {
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch {
      // Audio not supported in this environment
    }
  };

  const handleBarcodeScanned = async (code: string) => {
    const timeStr = new Date().toLocaleTimeString();
    try {
      try {
        const asset = await request<Asset>(`/api/v1/assets/barcode/${encodeURIComponent(code)}`);
        playSound(true);
        setScanHistory((prev) => [
          {
            id: Math.random().toString(),
            time: timeStr,
            code,
            type: t('scanner.serializedAsset'),
            details: `${asset.manufacturer} ${asset.model_name} (Tag: ${asset.asset_tag})`,
            success: true,
          },
          ...prev,
        ]);
        return;
      } catch {
        // Not an asset, try location
      }

      const loc = await request<Location>(`/api/v1/locations/barcode/${encodeURIComponent(code)}`);
      playSound(true);
      setScanHistory((prev) => [
        {
          id: Math.random().toString(),
          time: timeStr,
          code,
          type: t('scanner.locationNode'),
          details: `${loc.name} (${loc.name_path})`,
          success: true,
        },
        ...prev,
      ]);
    } catch {
      playSound(false);
      setScanHistory((prev) => [
        {
          id: Math.random().toString(),
          time: timeStr,
          code,
          type: t('scanner.unregisteredBarcode'),
          details: t('scanner.scanNotFound'),
          success: false,
        },
        ...prev,
      ]);
    }
  };

  useBarcodeScanner({ onScan: handleBarcodeScanned });

  return (
    <div className="space-y-4">
      {/* Header & Modes */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-xl p-4 shadow-md">
        <div className="flex items-center space-x-3">
          <div className="bg-emerald-500/10 border border-emerald-500/30 p-2 rounded-xl text-emerald-400">
            <ScanLine className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground tracking-tight">{t('scanner.title')}</h2>
            <span className="text-xs text-slate-400">{t('scanner.subtitle')}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode switch */}
          <div className="bg-surface-elevated p-1 rounded-xl border border-border flex text-xs">
            <button
              onClick={() => setMode('auto')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                mode === 'auto' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-400 hover:text-foreground'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('scanner.autoIntake')}</span>
            </button>
            <button
              onClick={() => setMode('audit')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                mode === 'audit' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-400 hover:text-foreground'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{t('scanner.auditMode')}</span>
            </button>
            <button
              onClick={() => setMode('query')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                mode === 'query' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-400 hover:text-foreground'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>{t('scanner.queryMode')}</span>
            </button>
          </div>

          <button
            onClick={() => playSound(true)}
            className="flex items-center space-x-1.5 text-xs text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-3 py-2 rounded-xl font-mono active:scale-95 transition-all"
            title={t('scanner.testChime')}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{t('scanner.chime')}</span>
          </button>
        </div>
      </div>

      {/* Optical HUD Frame & Stream Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Viewfinder Frame */}
        <div className="lg:col-span-3 bg-slate-950 border-2 border-slate-800/80 rounded-2xl p-8 relative overflow-hidden flex flex-col items-center justify-center min-h-[300px] shadow-2xl">
          <div className="w-52 h-44 border-2 border-dashed border-emerald-500/40 rounded-2xl relative flex items-center justify-center bg-emerald-950/10">
            {/* Scan Laser */}
            <div className="absolute left-3 right-3 h-0.5 bg-emerald-400 shadow-[0_0_12px_#10B981] animate-[pulse_2s_infinite]"></div>
            <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-emerald-400"></div>
            <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-emerald-400"></div>
            <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-emerald-400"></div>
            <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-emerald-400"></div>
            <ScanLine className="w-12 h-12 text-emerald-400/40" />
          </div>
          <div className="mt-4 text-center">
            <span className="text-xs font-mono font-bold text-emerald-400 tracking-wider">{t('scanner.hardwareListenerActive')}</span>
            <p className="text-[11px] text-slate-400 mt-1 max-w-sm">
              {t('scanner.hardwareListenerDesc')}
            </p>
          </div>
        </div>

        {/* Live Session Telemetry Stream */}
        <div className="lg:col-span-2 bg-surface rounded-2xl border border-border shadow-lg p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="font-bold text-foreground text-xs uppercase tracking-wider">{t('scanner.history')}</h3>
              <span className="text-[10px] text-emerald-400 font-mono font-bold">{t('scanner.scannedCount', { count: scanHistory.length })}</span>
            </div>
            <div className="mt-3 space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {scanHistory.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-xs">{t('scanner.awaitingScan')}</div>
              ) : (
                scanHistory.map((scan) => (
                  <div
                    key={scan.id}
                    className={`p-3 rounded-xl border text-xs flex items-center justify-between transition-all ${
                      scan.success
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      {scan.success ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                      <div className="min-w-0 truncate">
                        <span className="font-mono font-bold text-foreground block truncate">{scan.code}</span>
                        <span className="text-[10px] opacity-80 block truncate">{scan.details}</span>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] opacity-60 shrink-0 ml-2">{scan.time}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-border mt-3 text-center">
            <span className="text-[11px] text-slate-400">{t('scanner.supportedFormats')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
