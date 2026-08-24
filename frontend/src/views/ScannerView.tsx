import React, { useState } from 'react';
import { useBarcodeScanner } from '../hooks/useBarcodeScanner';
import { ScanLine, CheckCircle2, AlertOctagon, Volume2 } from 'lucide-react';
import { request } from '../lib/api';
import { Asset, Location } from '../types';

interface ScanEvent {
  id: string;
  time: string;
  code: string;
  type: string;
  details: string;
  success: boolean;
}

export const ScannerView: React.FC = () => {
  const [scanHistory, setScanHistory] = useState<ScanEvent[]>([]);
  const [activeMode, setActiveMode] = useState<string>('inspector');

  // Web Audio API feedback synthesizer
  const playSound = (success: boolean) => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (success) {
        // High-pitch dual chime
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else {
        // Low-pitch double buzz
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
      // First try resolving as Asset
      try {
        const asset = await request<Asset>(`/api/v1/assets/barcode/${encodeURIComponent(code)}`);
        playSound(true);
        setScanHistory((prev) => [
          {
            id: Math.random().toString(),
            time: timeStr,
            code,
            type: 'Serialized Asset',
            details: `${asset.manufacturer} ${asset.model_name} (Tag: ${asset.asset_tag})`,
            success: true,
          },
          ...prev,
        ]);
        return;
      } catch {
        // Not an asset, check Location
      }

      const loc = await request<Location>(`/api/v1/locations/barcode/${encodeURIComponent(code)}`);
      playSound(true);
      setScanHistory((prev) => [
        {
          id: Math.random().toString(),
          time: timeStr,
          code,
          type: 'Location',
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
          type: 'Unknown Barcode',
          details: 'Unregistered barcode / asset tag',
          success: false,
        },
        ...prev,
      ]);
    }
  };

  useBarcodeScanner({ onScan: handleBarcodeScanned });

  return (
    <div className="space-y-6">
      {/* Header & Modes */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="bg-emerald-500/10 border border-emerald-500/30 p-2.5 rounded-xl text-emerald-400">
            <ScanLine className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-wide">Floor Scanner Terminal</h2>
            <span className="text-xs text-slate-400">Point handheld scanner gun & pull trigger</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="flex items-center space-x-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-lg font-mono">
            <Volume2 className="w-3.5 h-3.5" />
            <span>Audio Chime Active</span>
          </span>
        </div>
      </div>

      {/* Target Scanning Visualizer Card */}
      <div className="bg-surface rounded-2xl border-2 border-dashed border-emerald-500/40 p-8 text-center shadow-2xl relative overflow-hidden">
        <div className="max-w-md mx-auto space-y-3">
          <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-center mx-auto text-emerald-400">
            <ScanLine className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">HARDWARE SCANNER LISTENER ACTIVE</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Keyboard wedge buffer captures barcodes directly from USB & Bluetooth scanners without requiring click focus.
          </p>
        </div>
      </div>

      {/* Live Session Scan Log */}
      <div className="bg-surface rounded-xl border border-border shadow-lg p-6">
        <h3 className="font-bold text-white tracking-wide pb-4 border-b border-border">📋 Live Scan Session History</h3>
        <div className="mt-4 space-y-2">
          {scanHistory.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">No barcodes scanned yet in this session.</div>
          ) : (
            scanHistory.map((scan) => (
              <div
                key={scan.id}
                className={`p-3.5 rounded-lg border text-xs flex items-center justify-between ${
                  scan.success
                    ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
                }`}
              >
                <div className="flex items-center space-x-3">
                  {scan.success ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertOctagon className="w-4 h-4 text-rose-400" />}
                  <div>
                    <span className="font-mono font-bold block">{scan.code}</span>
                    <span className="text-[11px] opacity-80">{scan.type}: {scan.details}</span>
                  </div>
                </div>
                <span className="font-mono opacity-60">{scan.time}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
