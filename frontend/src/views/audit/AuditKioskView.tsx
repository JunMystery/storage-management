import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { AuditLinkGateModal, KioskIdentity } from '../../components/audit/kiosk/AuditLinkGateModal';
import { AuditShareLinkModal } from '../../components/audit/AuditShareLinkModal';
import { KioskScanStream, AuditScanRecord } from '../../components/audit/kiosk/KioskScanStream';
import { AuditKioskTopBar } from '../../components/audit/kiosk/AuditKioskTopBar';
import { KioskScanBar } from '../../components/audit/kiosk/KioskScanBar';
import { AuditSkuDisambiguationModal, AuditSkuCandidate } from '../../components/audit/AuditSkuDisambiguationModal';

interface AuditKioskViewProps {
  token: string;
}

export const AuditKioskView: React.FC<AuditKioskViewProps> = ({ token }) => {
  const { t } = useI18n();
  const [sessionData, setSessionData] = useState<any>(null);
  const [tokenInfo, setTokenInfo] = useState<any>(null);
  const [scanHistory, setScanHistory] = useState<AuditScanRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Identity State
  const [identity, setIdentity] = useState<KioskIdentity | null>(null);
  const [isGateOpen, setIsGateOpen] = useState<boolean>(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);

  // Scan input state
  const [barcode, setBarcode] = useState<string>('');
  const [qty, setQty] = useState<number>(1);
  const [scanning, setScanning] = useState<boolean>(false);
  const [scanMessage, setScanMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const barcodeInputRef = useRef<HTMLInputElement>(null);

  // SKU Disambiguation State
  const [disambigCandidates, setDisambigCandidates] = useState<AuditSkuCandidate[]>([]);
  const [disambigBarcode, setDisambigBarcode] = useState<string>('');

  const fetchSession = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/v1/audits/kiosk/session?token=${token}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || err.error || t('locations.invalidSessionLink'));
      }
      const rawJson = await res.json();
      const payload = rawJson.data || rawJson;
      const session = payload.session || payload.cycle_count;
      const tok = payload.token || payload.token_info;
      const history = payload.scan_history || [];

      setSessionData(session);
      setTokenInfo(tok);
      setScanHistory(history);

      const savedIdent = localStorage.getItem(`kiosk_ident_${token}`);
      if (savedIdent) {
        try {
          setIdentity(JSON.parse(savedIdent));
        } catch {
          setIsGateOpen(true);
        }
      } else if (tok?.token_type === 'worker_sublink' && tok.worker_name) {
        const workerIdent: KioskIdentity = { type: 'worker', name: tok.worker_name };
        setIdentity(workerIdent);
        localStorage.setItem(`kiosk_ident_${token}`, JSON.stringify(workerIdent));
      } else {
        setIsGateOpen(true);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchSession();
  }, [token]);

  const handleIdentityConfirmed = (ident: KioskIdentity) => {
    setIdentity(ident);
    localStorage.setItem(`kiosk_ident_${token}`, JSON.stringify(ident));
    setIsGateOpen(false);
    setTimeout(() => barcodeInputRef.current?.focus(), 150);
  };

  const executeScan = async (codeToScan: string, candidate?: AuditSkuCandidate) => {
    if (!codeToScan.trim() || !identity) return;

    try {
      setScanning(true);
      setScanMessage(null);
      const res = await fetch('/api/v1/audits/kiosk/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          barcode: codeToScan.trim(),
          counted_qty: qty,
          scanned_by_type: identity.type,
          scanned_by_name: identity.name,
          asset_id: candidate?.asset_id,
          item_id: candidate?.item_id,
        }),
      });

      const rawJson = await res.json();

      if (res.status === 409 && rawJson.error === 'multiple_skus_found' && rawJson.candidates?.length > 1) {
        setDisambigCandidates(rawJson.candidates);
        setDisambigBarcode(codeToScan.trim());
        return;
      }

      if (!res.ok) {
        throw new Error(rawJson.error?.message || rawJson.error || 'Scan submission failed');
      }

      const itemData = rawJson.data?.item || rawJson.data;
      setScanMessage({
        type: 'success',
        text: `Scanned: ${candidate?.sku || itemData?.sku || codeToScan} - ${candidate?.item_name || itemData?.name || ''} (+${qty})`,
      });
      setBarcode('');
      setQty(1);
      await fetchSession();
    } catch (err: any) {
      setScanMessage({ type: 'error', text: err.message });
    } finally {
      setScanning(false);
      barcodeInputRef.current?.focus();
    }
  };

  const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeScan(barcode);
  };

  const handleSelectCandidate = (cand: AuditSkuCandidate) => {
    setDisambigCandidates([]);
    executeScan(disambigBarcode, cand);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <RefreshCw className="w-8 h-8 text-primary animate-spin mb-3" />
        <p className="text-sm font-medium text-muted-foreground">{t('common.loading')}</p>
      </div>
    );
  }

  if (error || !sessionData) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 text-center">
        <AlertTriangle className="w-12 h-12 text-rose-500 mb-3" />
        <h1 className="text-lg font-bold text-foreground mb-1">{t('locations.accessRestricted')}</h1>
        <p className="text-sm text-muted-foreground max-w-md">{error || t('locations.invalidSessionLink')}</p>
      </div>
    );
  }

  const items: any[] = sessionData.items || [];
  const countedCount = items.filter((i) => i.counted_qty > 0).length;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Bar with Language Switcher */}
      <AuditKioskTopBar
        sessionData={sessionData}
        tokenInfo={tokenInfo}
        identity={identity}
        onOpenShareModal={() => setIsShareModalOpen(true)}
        onRefresh={fetchSession}
      />

      {/* Main Kiosk Content */}
      <main className="flex-1 p-4 max-w-6xl w-full mx-auto space-y-4">
        {/* Quick Scan Input Box */}
        <KioskScanBar
          barcode={barcode}
          qty={qty}
          scanning={scanning}
          canScan={!!barcode.trim() && !!identity}
          scanMessage={scanMessage}
          barcodeInputRef={barcodeInputRef}
          onBarcodeChange={setBarcode}
          onQtyChange={setQty}
          onSubmit={handleScanSubmit}
        />

        {/* Audit Progress & Scan History */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left: Session Items */}
          <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-4 shadow-sm flex flex-col space-y-3">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {t('locations.sessionItemsProgress', { counted: countedCount, total: items.length })}
              </h3>
              <span className="text-xs font-mono font-semibold text-emerald-400">
                {items.length > 0 ? Math.round((countedCount / items.length) * 100) : 0} {t('locations.percentDone')}
              </span>
            </div>

            <div className="space-y-2 overflow-y-auto max-h-[500px]">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-surface-elevated border border-border rounded-xl flex items-center justify-between text-xs transition-all"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-foreground truncate">{item.sku}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-semibold border border-border">
                        {item.location_name || 'Shelf'}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{item.name}</p>
                  </div>

                  <div className="text-right shrink-0 pl-3">
                    <div className="font-mono font-bold text-sm">
                      <span className={item.counted_qty > 0 ? 'text-emerald-400' : 'text-muted-foreground'}>
                        {item.counted_qty}
                      </span>
                      <span className="text-muted-foreground text-xs"> / {item.expected_qty}</span>
                    </div>
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                      item.counted_qty === item.expected_qty
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : item.counted_qty > 0
                        ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {item.counted_qty === item.expected_qty
                        ? t('locations.statusMatched')
                        : item.counted_qty > 0
                        ? t('locations.statusDiscrepant')
                        : t('locations.statusPending')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Live Scan History Stream */}
          <KioskScanStream scanHistory={scanHistory} />
        </div>
      </main>

      {/* Gate Modal */}
      {isGateOpen && tokenInfo && (
        <AuditLinkGateModal
          isOpen={isGateOpen}
          tokenInfo={tokenInfo}
          rawToken={token}
          onIdentityConfirmed={handleIdentityConfirmed}
        />
      )}

      {/* Share Modal for Manager inside Kiosk */}
      {isShareModalOpen && sessionData && (
        <AuditShareLinkModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          cycleCountId={sessionData.id}
          countNumber={sessionData.count_number}
        />
      )}

      {/* SKU Disambiguation Modal */}
      <AuditSkuDisambiguationModal
        isOpen={disambigCandidates.length > 0}
        onClose={() => setDisambigCandidates([])}
        serialNumber={disambigBarcode}
        candidates={disambigCandidates}
        onSelectCandidate={handleSelectCandidate}
      />
    </div>
  );
};
