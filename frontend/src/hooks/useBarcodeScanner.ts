import { useEffect, useRef } from 'react';

interface UseBarcodeScannerProps {
  onScan: (scannedCode: string) => void;
  minChars?: number;
  maxIntervalMs?: number;
}

export const useBarcodeScanner = ({
  onScan,
  minChars = 3,
  maxIntervalMs = 50,
}: UseBarcodeScannerProps) => {
  const bufferRef = useRef<string>('');
  const lastKeyTimeRef = useRef<number>(0);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Avoid intercepting typing when focus is inside a form input/textarea
      const target = event.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      const currentTime = Date.now();
      const interval = currentTime - lastKeyTimeRef.current;
      lastKeyTimeRef.current = currentTime;

      if (event.key === 'Enter') {
        if (bufferRef.current.length >= minChars) {
          onScan(bufferRef.current);
          bufferRef.current = '';
        }
        return;
      }

      // If typing speed is fast (< maxIntervalMs) or buffer is just starting
      if (interval < maxIntervalMs || bufferRef.current.length === 0) {
        if (event.key.length === 1) {
          bufferRef.current += event.key;
        }
      } else {
        // Slow interval: reset buffer
        bufferRef.current = event.key.length === 1 ? event.key : '';
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onScan, minChars, maxIntervalMs]);
};
