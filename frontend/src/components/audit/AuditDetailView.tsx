import React, { useState } from 'react';
import {
  ArrowLeft,
  Barcode,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
} from 'lucide-react';
import { CycleCount, CycleCountItem } from '../../types';
import { request } from '../../lib/api';
import { useI18n } from '../../i18n/useI18n';
import { TableEmptyState } from '../common/TableEmptyState';

interface AuditDetailViewProps {
  audit: CycleCount;
  onBack: () => void;
  onRefresh: () => void;
}

export const AuditDetailView: React.FC<AuditDetailViewProps> = ({
  audit,
  onBack,
  onRefresh,
}) => {
  const { t } = useI18n();
  const [scanCode, setScanCode] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [isReconciling, setIsReconciling] = useState(false);

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanCode.trim()) return;
    setIsScanning(true);
    try {
      await request(`/api/v1/audits/${audit.id}/scan`, {
        method: 'POST',
        body: JSON.stringify({ barcode: scanCode.trim() }),
      });
      setScanCode('');
      onRefresh();
    } catch (err: any) {
      alert(err?.message || 'Scan recording failed');
    } finally {
      setIsScanning(false);
    }
  };

  const handleReconcile = async () => {
    if (!window.confirm('Are you sure you want to reconcile all counts and update the audit ledger?')) {
      return;
    }
    setIsReconciling(true);
    try {
      await request(`/api/v1/audits/${audit.id}/reconcile`, {
        method: 'POST',
        body: JSON.stringify({ resolution_notes: 'Reconciled via web audit console' }),
      });
      onRefresh();
    } catch (err: any) {
      alert(err?.message || 'Reconciliation failed');
    } finally {
      setIsReconciling(false);
    }
  };

  const items = audit.items || [];
  const matchedCount = items.filter((i) => i.resolution_status === 'matched').length;
  const discrepancyCount = items.filter((i) => i.resolution_status === 'discrepancy').length;

  return (
    <div className="space-y-6">
      {/* Back and Title Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('audits.backToSessions')}</span>
        </button>

        {audit.status === 'in_progress' && (
          <button
            onClick={handleReconcile}
            disabled={isReconciling}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-lg shadow-sky-900/30 transition-all disabled:opacity-50"
          >
            <FileCheck className="w-4 h-4" />
            <span>{isReconciling ? t('common.loading') : t('audits.reconcileAndClose')}</span>
          </button>
        )}
      </div>

      {/* Header Info */}
      <div className="bg-surface border border-border rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <h2 className="text-lg font-bold text-white tracking-wide font-mono">{audit.count_number}</h2>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase border ${
                audit.status === 'completed'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              }`}
            >
              {audit.status}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {t('audits.targetLocation')}: <span className="text-white font-medium">{audit.location_name || audit.target_location_id}</span>
          </p>
        </div>

        <div className="flex items-center space-x-6">
          <div className="text-right">
            <div className="text-[11px] text-emerald-400 font-semibold flex items-center justify-end space-x-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t('audits.matchedCount', { count: matchedCount })}</span>
            </div>
            <div className="text-[11px] text-amber-400 font-semibold flex items-center justify-end space-x-1 mt-0.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{t('audits.discrepancyCount', { count: discrepancyCount })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scan Input (if in progress) */}
      {audit.status === 'in_progress' && (
        <div className="bg-surface border border-border rounded-xl p-4 shadow-md">
          <form onSubmit={handleScanSubmit} className="flex items-center space-x-3">
            <div className="relative flex-1">
              <Barcode className="w-5 h-5 absolute left-3 top-2.5 text-emerald-400" />
              <input
                type="text"
                placeholder={t('audits.scanPlaceholder')}
                value={scanCode}
                onChange={(e) => setScanCode(e.target.value)}
                autoFocus
                className="w-full bg-surface-elevated border border-border rounded-lg pl-10 pr-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={isScanning}
              className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors disabled:opacity-50"
            >
              {isScanning ? t('common.loading') : t('audits.recordScan')}
            </button>
          </form>
        </div>
      )}

      {/* Line Items Table */}
      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="table-head-row">
              <tr>
                <th className="table-head-cell">{t('audits.tagSku')}</th>
                <th className="table-head-cell">{t('audits.nameModel')}</th>
                <th className="table-head-cell text-center">{t('audits.expected')}</th>
                <th className="table-head-cell text-center">{t('audits.counted')}</th>
                <th className="table-head-cell text-center">{t('audits.discrepancy')}</th>
                <th className="table-head-cell text-right">{t('audits.resolution')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-slate-300">
              {items.length === 0 ? (
                <TableEmptyState
                  colSpan={6}
                  title={t('audits.noItems')}
                  description={t('common.noData')}
                />
              ) : (
                items.map((item: CycleCountItem, idx: number) => (
                  <tr
                    key={item.id}
                    className="table-row-hover animate-row-enter transition-colors"
                    style={{ animationDelay: `${Math.min(idx * 35, 350)}ms` }}
                  >
                    <td className="px-4 py-3 font-mono font-bold text-white">
                      {item.asset_tag || item.item_sku || t('common.unassigned')}
                    </td>
                    <td className="px-4 py-3 text-slate-300">{item.asset_model || item.item_name || t('common.na')}</td>
                    <td className="px-4 py-3 text-center font-mono">{item.expected_qty}</td>
                    <td className="px-4 py-3 text-center font-mono font-bold text-emerald-400">
                      {item.counted_qty}
                    </td>
                    <td className="px-4 py-3 text-center font-mono">
                      <span className={item.discrepancy !== 0 ? 'text-amber-400 font-bold' : 'text-slate-500'}>
                        {item.discrepancy > 0 ? `+${item.discrepancy}` : item.discrepancy}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase border ${
                          item.resolution_status === 'matched'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        }`}
                      >
                        {item.resolution_status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
