import React, { useState, useEffect, useCallback } from 'react';
import { X, ArrowRightLeft, AlertCircle, Check } from 'lucide-react';
import { useDepartment } from '../../context/DepartmentContext';
import { useI18n } from '../../i18n/useI18n';
import { api } from '../../lib/api';
import { Transfer } from '../../types';
import { DialogPortal } from '../../components/common/Modal';

interface IncomingDeptTransfersModalProps {
  onClose: () => void;
}

export const IncomingDeptTransfersModal: React.FC<IncomingDeptTransfersModalProps> = ({ onClose }) => {
  const { currentDepartment } = useDepartment();
  const { t } = useI18n();
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadTransfers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.getPendingDeptTransfers(currentDepartment?.id);
      setTransfers(res || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('department.loadError'));
    } finally {
      setLoading(false);
    }
  }, [currentDepartment?.id, t]);

  useEffect(() => {
    loadTransfers();
  }, [loadTransfers]);

  const handleAccept = async (transferId: string) => {
    try {
      setSubmitting(true);
      setError(null);
      await api.acceptDeptTransfer(transferId);
      loadTransfers();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('department.acceptError'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async (transferId: string) => {
    try {
      setSubmitting(true);
      setError(null);
      await api.rejectDeptTransfer(transferId, rejectReason);
      setRejectId(null);
      setRejectReason('');
      loadTransfers();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('department.rejectError'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DialogPortal isOpen={true} onClose={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface border border-border rounded-xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-surface-hover/30">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">
              {t('department.incomingTransfers')}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-surface-hover text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-center gap-2 text-rose-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="text-xs text-slate-400">
            {currentDepartment ? (
              <span>
                {t('department.currentDepartment')}: <strong className="text-white">{currentDepartment.name}</strong>
              </span>
            ) : (
              <span>{t('department.scopeAll')}</span>
            )}
          </div>

          {loading ? (
            <div className="py-8 text-center text-xs text-slate-500">
              {t('common.loading')}
            </div>
          ) : transfers.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              {t('department.noIncomingTransfers')}
            </div>
          ) : (
            <div className="space-y-3">
              {transfers.map((tr) => (
                <div key={tr.id} className="p-3 bg-surface-hover/40 border border-border rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-amber-400">{tr.transfer_number}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-medium">
                      {tr.items?.length || 0} {t('common.items')}
                    </span>
                  </div>
                  {tr.reason && <p className="text-xs text-slate-300 italic">{tr.reason}</p>}
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => setRejectId(tr.id)}
                      className="px-2.5 py-1 text-xs rounded bg-rose-600/20 text-rose-300 hover:bg-rose-600/30 font-medium"
                    >
                      {t('department.rejectTransfer')}
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleAccept(tr.id)}
                      className="px-2.5 py-1 text-xs rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {t('department.acceptTransfer')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {rejectId && (
            <div className="p-3 bg-surface-hover/50 border border-border rounded-lg space-y-2">
              <label className="text-xs font-medium text-slate-300">
                {t('department.rejectReason')}
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder={t('department.rejectReasonPlaceholder')}
                className="w-full h-20 text-xs bg-background border border-border rounded p-2 text-white focus:outline-none focus:border-amber-500"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectId(null)}
                  className="px-3 py-1 text-xs rounded bg-surface hover:bg-surface-hover text-slate-300"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleReject(rejectId)}
                  className="px-3 py-1 text-xs rounded bg-rose-600 hover:bg-rose-500 text-white font-medium"
                >
                  {t('department.rejectTransfer')}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3 border-t border-border bg-surface-hover/20 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium rounded-lg bg-surface-hover text-slate-300 hover:text-white transition-colors"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </DialogPortal>
  );
};
