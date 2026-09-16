import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  EyeOff,
  RotateCcw,
  Send,
  Save,
  UserCheck,
} from 'lucide-react';
import { CycleCount } from '../../types';
import { useI18n } from '../../i18n/useI18n';

interface AuditHeaderBarProps {
  audit: CycleCount;
  onBack: () => void;
  isInProgress: boolean;
  isReconciling: boolean;
  isAdmin: boolean;
  canAssign?: boolean;
  isActionLoading: boolean;
  onSendToReconcile: () => void;
  onReopen: () => void;
  onComplete: () => void;
  onOpenAssignModal?: () => void;
}

export const AuditHeaderBar: React.FC<AuditHeaderBarProps> = ({
  audit,
  onBack,
  isInProgress,
  isReconciling,
  isAdmin,
  canAssign = false,
  isActionLoading,
  onSendToReconcile,
  onReopen,
  onComplete,
  onOpenAssignModal,
}) => {

  const { t, formatDate } = useI18n();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">{t('audits.statusCompleted')}</span>;
      case 'reconciling':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase bg-purple-500/10 text-purple-400 border border-purple-500/30">{t('audits.statusReconciling')}</span>;
      case 'draft':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase bg-slate-500/10 text-slate-400 border border-slate-500/30">{t('audits.statusDraft')}</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/30">{t('audits.statusInProgress')}</span>;
    }
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-4 sm:p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div className="flex items-center space-x-3 mb-2 flex-wrap gap-y-1">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center space-x-1.5 text-xs font-semibold text-slate-400 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('audits.backToSessions')}</span>
          </button>
          <span className="text-slate-600">|</span>
          <span className="font-mono text-sm font-bold text-foreground">{audit.count_number}</span>
          {getStatusBadge(audit.status)}
          {audit.is_blind && (
            <span className="inline-flex items-center space-x-1 text-xs px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-medium">
              <EyeOff className="w-3 h-3" />
              <span>{t('audits.blindAudit')}</span>
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2 text-xs text-slate-400 flex-wrap gap-y-1">
          <span className="flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatDate(audit.started_at)}</span>
          </span>
          {audit.notes && (
            <>
              <span className="text-slate-600">•</span>
              <span className="italic">"{audit.notes}"</span>
            </>
          )}
          {audit.assignees && audit.assignees.length > 0 && (
            <>
              <span className="text-slate-600">•</span>
              <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                <UserCheck className="w-3.5 h-3.5" />
                <span>{audit.assignees.map((a) => a.full_name || a.username).join(', ')}</span>
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-2 flex-wrap gap-y-2">
        {canAssign && onOpenAssignModal && (isInProgress || audit.status === 'draft') && (
          <button
            type="button"
            onClick={onOpenAssignModal}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-surface-elevated hover:bg-surface border border-border text-foreground text-xs font-semibold transition"
          >
            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('audits.assignAuditors')}</span>
          </button>
        )}
        {isInProgress && (
          <>

            <button
              type="button"
              onClick={onBack}
              title={t('audits.saveDraftSuccess')}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-surface-elevated hover:bg-surface border border-border text-foreground text-xs font-semibold transition"
            >
              <Save className="w-3.5 h-3.5 text-slate-400" />
              <span>{t('audits.pauseAndSaveDraft')}</span>
            </button>
            <button
              type="button"
              onClick={onSendToReconcile}
              disabled={isActionLoading}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg shadow-sky-900/30 transition"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{t('audits.sendToReconcile')}</span>
            </button>
          </>
        )}

        {isReconciling && isAdmin && (
          <>
            <button
              type="button"
              onClick={onReopen}
              disabled={isActionLoading}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-surface-elevated hover:bg-surface border border-border text-foreground text-xs font-semibold transition"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span>{t('audits.reopenForStaff')}</span>
            </button>
            <button
              type="button"
              onClick={onComplete}
              disabled={isActionLoading}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg shadow-emerald-900/30 transition"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t('audits.finalizeAndComplete')}</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
