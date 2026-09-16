import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, RefreshCw, AlertTriangle, ScanLine } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface CameraScannerViewfinderProps {
  isActive: boolean;
  onToggle: () => void;
  onScan: (code: string) => void;
}

export const CameraScannerViewfinder: React.FC<CameraScannerViewfinderProps> = ({
  isActive,
  onToggle,
  onScan,
}) => {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const lastScannedCodeRef = useRef<{ code: string; time: number }>({ code: '', time: 0 });

  const hasBarcodeDetector = typeof window !== 'undefined' && 'BarcodeDetector' in window;

  useEffect(() => {
    if (!isActive) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      return;
    }

    let isSubscribed = true;
    setErrorMsg(null);

    navigator.mediaDevices
      ?.getUserMedia({
        video: { facingMode: { ideal: facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      })
      .then((stream) => {
        if (!isSubscribed) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      })
      .catch((err) => {
        if (!isSubscribed) return;
        console.error('Camera access failed:', err);
        setErrorMsg(t('scanner.cameraPermissionDenied'));
      });

    return () => {
      isSubscribed = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [isActive, facingMode, t]);

  useEffect(() => {
    if (!isActive || !hasBarcodeDetector) return;

    let detector: any = null;
    try {
      const BarcodeDetectorClass = (window as any).BarcodeDetector;
      detector = new BarcodeDetectorClass({
        formats: ['qr_code', 'code_128', 'code_39', 'ean_13', 'data_matrix'],
      });
    } catch (e) {
      console.warn('BarcodeDetector init error:', e);
      return;
    }

    const intervalId = setInterval(async () => {
      if (!videoRef.current || videoRef.current.readyState < 2) return;
      try {
        const barcodes = await detector.detect(videoRef.current);
        if (barcodes && barcodes.length > 0) {
          const rawValue = barcodes[0].rawValue?.trim();
          const now = Date.now();
          if (rawValue && (rawValue !== lastScannedCodeRef.current.code || now - lastScannedCodeRef.current.time > 1500)) {
            lastScannedCodeRef.current = { code: rawValue, time: now };
            onScan(rawValue);
          }
        }
      } catch {
        // Frame analysis error fallback
      }
    }, 200);

    return () => clearInterval(intervalId);
  }, [isActive, hasBarcodeDetector, onScan]);

  const toggleFacing = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  return (
    <div className="bg-slate-950 border-2 border-slate-800/80 rounded-2xl p-4 relative overflow-hidden flex flex-col items-center justify-center min-h-[300px] shadow-2xl">
      {/* Top Toolbar */}
      <div className="absolute top-3 right-3 flex items-center gap-2 z-20">
        {isActive && (
          <button
            onClick={toggleFacing}
            title={t('scanner.switchCamera')}
            className="p-2 rounded-xl bg-surface-elevated/80 hover:bg-slate-700 text-slate-300 border border-border backdrop-blur-sm transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        )}
        <button
          onClick={onToggle}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold backdrop-blur-sm border transition ${
            isActive
              ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30'
              : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
          }`}
        >
          {isActive ? <CameraOff className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
          <span>{isActive ? t('scanner.stopCamera') : t('scanner.startCamera')}</span>
        </button>
      </div>

      {isActive ? (
        <div className="w-full h-full relative flex items-center justify-center min-h-[260px]">
          <video
            ref={videoRef}
            playsInline
            muted
            className="absolute inset-0 w-full h-full object-cover rounded-xl opacity-90"
          />
          <div className="w-56 h-48 border-2 border-dashed border-emerald-400/80 rounded-2xl relative flex items-center justify-center bg-emerald-950/20 z-10 pointer-events-none shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <div className="absolute left-2 right-2 h-0.5 bg-emerald-400 shadow-[0_0_12px_#10B981] animate-[pulse_1.5s_infinite]" />
            <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-emerald-400" />
            <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-emerald-400" />
            <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-emerald-400" />
            <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-emerald-400" />
          </div>
          {!hasBarcodeDetector && (
            <div className="absolute bottom-2 inset-x-4 bg-amber-500/90 text-slate-950 text-[11px] p-2 rounded-lg font-medium text-center z-20">
              {t('scanner.cameraNotSupported')}
            </div>
          )}
          {errorMsg && (
            <div className="absolute inset-4 bg-slate-900/95 flex flex-col items-center justify-center p-4 rounded-xl text-center z-20">
              <AlertTriangle className="w-8 h-8 text-rose-400 mb-2" />
              <p className="text-xs text-rose-300 font-medium">{errorMsg}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="w-52 h-40 border-2 border-dashed border-emerald-500/40 rounded-2xl relative flex items-center justify-center bg-emerald-950/10">
            <div className="absolute left-3 right-3 h-0.5 bg-emerald-400 shadow-[0_0_12px_#10B981] animate-[pulse_2s_infinite]" />
            <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-emerald-400" />
            <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-emerald-400" />
            <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-emerald-400" />
            <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-emerald-400" />
            <ScanLine className="w-12 h-12 text-emerald-400/40" />
          </div>
          <div className="mt-4">
            <span className="text-xs font-mono font-bold text-emerald-400 tracking-wider">
              {t('scanner.hardwareListenerActive')}
            </span>
            <p className="text-[11px] text-slate-400 mt-1 max-w-sm">
              {t('scanner.hardwareListenerDesc')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
