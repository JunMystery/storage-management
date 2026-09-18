import React, { useState } from 'react';
import { Barcode, EyeOff, AlertCircle } from 'lucide-react';
import { CycleCount, Location, User } from '../../types';
import { request, getAccessToken } from '../../lib/api';
import { useI18n } from '../../i18n/useI18n';
import { useAuth } from '../../context/AuthContext';
import { dialog } from '../../context/DialogContext';
import { AuditHeaderBar } from './AuditHeaderBar';
import { AuditActiveLocationBar } from './AuditActiveLocationBar';
import { AuditItemsTable } from './AuditItemsTable';
import { AssignAuditorsModal } from './AssignAuditorsModal';
import { AuditSkuDisambiguationModal, AuditSkuCandidate } from './AuditSkuDisambiguationModal';

interface AuditDetailViewProps {
  audit: CycleCount;
  locations: Location[];
  users?: User[];
  onBack: () => void;
  onRefresh: () => void;
  isAdmin?: boolean;
}

export const AuditDetailView: React.FC<AuditDetailViewProps> = ({
  audit,
  locations,
  users = [],
  onBack,
  onRefresh,
  isAdmin = false,
}) => {
  const { t } = useI18n();
  const { user } = useAuth();
  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);

  const [scanCode, setScanCode] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeLocationId, setActiveLocationId] = useState<string>(
    audit.target_location_id || (locations.length > 0 ? locations[0].id : '')
  );

  const [disambigCandidates, setDisambigCandidates] = useState<AuditSkuCandidate[]>([]);
  const [disambigCode, setDisambigCode] = useState<string>('');

  const isInProgress = audit.status === 'in_progress' || audit.status === 'draft';
  const isReconciling = audit.status === 'reconciling';
  const isCompleted = audit.status === 'completed';

  const executeScan = async (code: string, candidate?: AuditSkuCandidate) => {
    if (!code.trim()) return;
    setIsScanning(true);
    setError(null);
    try {
      const authToken = getAccessToken();
      const res = await fetch(`/api/v1/audits/${audit.id}/scan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          code: code.trim(),
          scanned_location_id: activeLocationId || undefined,
          asset_id: candidate?.asset_id,
          item_id: candidate?.item_id,
        }),
      });

      const rawJson = await res.json().catch(() => ({}));
      if (res.status === 409 && rawJson.error === 'multiple_skus_found' && rawJson.candidates?.length > 1) {
        setDisambigCandidates(rawJson.candidates);
        setDisambigCode(code.trim());
        return;
      }

      if (!res.ok) {
        throw new Error(rawJson.error?.message || rawJson.error || 'Scan error');
      }

      setScanCode('');
      onRefresh();
    } catch (err: any) {
      setError(err?.message || 'Scan error');
    } finally {
      setIsScanning(false);
    }
  };

  const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeScan(scanCode);
  };

  const handleSelectCandidate = (cand: AuditSkuCandidate) => {
    setDisambigCandidates([]);
    executeScan(disambigCode, cand);
  };

  const handleUpdateCountedQty = async (itemId: string, countedQty: number) => {
    setError(null);
    try {
      await request(`/api/v1/audits/${audit.id}/items/${itemId}`, {
        method: 'PUT',
        body: JSON.stringify({ counted_qty: countedQty }),
      });
      onRefresh();
    } catch (err: any) {
      setError(err?.message || 'Update error');
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    setError(null);
    try {
      await request(`/api/v1/audits/${audit.id}/items/${itemId}`, {
        method: 'DELETE',
      });
      onRefresh();
    } catch (err: any) {
      setError(err?.message || 'Delete error');
    }
  };

  const handleSendToReconcile = async () => {
    const ok = await dialog.confirm(t('audits.sendToReconcileConfirm'));
    if (!ok) return;
    setIsActionLoading(true);
    setError(null);
    try {
      await request(`/api/v1/audits/${audit.id}/reconcile`, { method: 'POST' });
      onRefresh();
    } catch (err: any) {
      setError(err?.message || 'Reconcile error');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleReopen = async () => {
    const ok = await dialog.confirm(t('audits.reopenConfirm'));
    if (!ok) return;
    setIsActionLoading(true);
    setError(null);
    try {
      await request(`/api/v1/audits/${audit.id}/reopen`, { method: 'POST' });
      onRefresh();
    } catch (err: any) {
      setError(err?.message || 'Reopen error');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleComplete = async () => {
    const ok = await dialog.confirm(t('audits.finalizeConfirm'));
    if (!ok) return;
    setIsActionLoading(true);
    setError(null);
    try {
      await request(`/api/v1/audits/${audit.id}/complete`, { method: 'POST' });
      onRefresh();
    } catch (err: any) {
      setError(err?.message || 'Complete error');
    } finally {
      setIsActionLoading(false);
    }
  };

  const items = audit.items || [];
  const matchedCount = items.filter((i) => i.resolution_status === 'matched').length;
  const discrepancyCount = items.filter((i) => i.resolution_status === 'discrepancy').length;
  const misplacedCount = items.filter((i) => i.is_misplaced).length;

  const isViewer = user?.role === 'viewer';
  const canAssign = !isViewer && (isAdmin || user?.role === 'manager' || audit.audited_by_user_id === user?.id);

  return (
    <div className="space-y-4">
      <AuditHeaderBar
        audit={audit}
        onBack={onBack}
        isInProgress={isInProgress && !isViewer}
        isReconciling={isReconciling}
        isAdmin={isAdmin}
        canAssign={canAssign}
        isActionLoading={isActionLoading}
        onSendToReconcile={handleSendToReconcile}
        onReopen={handleReopen}
        onComplete={handleComplete}
        onOpenAssignModal={() => setIsAssignModalOpen(true)}
      />

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {audit.is_blind && isInProgress && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center space-x-2">
          <EyeOff className="w-4 h-4 shrink-0 text-amber-400" />
          <span>{t('audits.blindModeActive')}</span>
        </div>
      )}

      {isInProgress && (
        <AuditActiveLocationBar
          locations={locations}
          activeLocationId={activeLocationId}
          onSelectLocation={setActiveLocationId}
        />
      )}

      {isInProgress && !isViewer && (
        <div className="bg-surface border border-border rounded-xl p-4 shadow-sm">
          <form onSubmit={handleScanSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Barcode className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={scanCode}
                onChange={(e) => setScanCode(e.target.value)}
                placeholder={t('audits.scanPlaceholder')}
                disabled={isScanning}
                className="w-full bg-surface-elevated border border-border rounded-xl pl-9 pr-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-mono"
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={isScanning || !scanCode.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold transition"
            >
              {isScanning ? t('common.loading') : t('audits.recordScan')}
            </button>
          </form>
        </div>
      )}

      {(isReconciling || isCompleted) && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="bg-surface border border-border rounded-xl p-3.5 text-center">
            <span className="block text-[11px] text-slate-400 font-medium">{t('audits.matchedCount')}</span>
            <span className="text-lg font-bold text-emerald-400 font-mono">{matchedCount}</span>
          </div>
          <div className="bg-surface border border-border rounded-xl p-3.5 text-center">
            <span className="block text-[11px] text-slate-400 font-medium">{t('audits.discrepancyCount')}</span>
            <span className={`text-lg font-bold font-mono ${discrepancyCount > 0 ? 'text-rose-400' : 'text-slate-400'}`}>
              {discrepancyCount}
            </span>
          </div>
          <div className="col-span-2 sm:col-span-1 bg-surface border border-border rounded-xl p-3.5 text-center">
            <span className="block text-[11px] text-slate-400 font-medium">{t('audits.misplaced')}</span>
            <span className={`text-lg font-bold font-mono ${misplacedCount > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
              {misplacedCount}
            </span>
          </div>
        </div>
      )}

      <AuditItemsTable
        items={items}
        isBlind={!!audit.is_blind}
        status={audit.status}
        onUpdateCountedQty={isViewer ? undefined : handleUpdateCountedQty}
        onDeleteItem={isViewer ? undefined : handleDeleteItem}
      />

      <AssignAuditorsModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        onSuccess={onRefresh}
        audit={audit}
        users={users}
      />

      <AuditSkuDisambiguationModal
        isOpen={disambigCandidates.length > 0}
        onClose={() => setDisambigCandidates([])}
        serialNumber={disambigCode}
        candidates={disambigCandidates}
        onSelectCandidate={handleSelectCandidate}
      />
    </div>
  );
};
