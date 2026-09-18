import React from 'react';
import { CycleCount } from '../../types';
import { usePagination } from '../../hooks/usePagination';
import { dialog } from '../../context/DialogContext';
import { Pagination } from '../common/Pagination';
import { ClipboardCheck, Clock, ArrowRight, Trash2, EyeOff, Layers, Users, UserCheck, Link as LinkIcon } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface AuditSessionsGridProps {
  audits: CycleCount[];
  isLoading: boolean;
  onSelectAudit: (audit: CycleCount) => void;
  onDeleteAudit?: (audit: CycleCount) => void;
  onShareAudit?: (audit: CycleCount) => void;
  isAdmin?: boolean;
}

export const AuditSessionsGrid: React.FC<AuditSessionsGridProps> = ({
  audits,
  isLoading,
  onSelectAudit,
  onDeleteAudit,
  onShareAudit,
  isAdmin,
}) => {
  const { t, formatDate } = useI18n();
  const {
    paginatedItems,
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    pageSize,
    goToPage,
    setPageSize,
  } = usePagination(audits, { initialPageSize: 12 });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-surface rounded-xl border border-border">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-xs text-slate-400 font-medium">{t('audits.loadingSessions')}</p>
      </div>
    );
  }

  if (audits.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-surface rounded-xl border border-border text-center">
        <ClipboardCheck className="w-12 h-12 text-slate-400 mb-3" />
        <p className="text-sm font-semibold text-foreground">{t('audits.noSessionsFound')}</p>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">{t('audits.statusCompleted')}</span>;
      case 'reconciling':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/10 text-purple-400 border border-purple-500/30">{t('audits.statusReconciling')}</span>;
      case 'draft':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-500/10 text-slate-400 border border-slate-500/30">{t('audits.statusDraft')}</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/30">{t('audits.statusInProgress')}</span>;
    }
  };

  const getScopeLabel = (scope?: string) => {
    switch (scope) {
      case 'category': return t('audits.scopeCategory');
      case 'zone': return t('audits.scopeZone');
      case 'custom': return t('audits.scopeCustom');
      default: return t('audits.scopeAll');
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {paginatedItems.map((audit) => (
          <div
            key={audit.id}
            onClick={() => onSelectAudit(audit)}
            className="bg-surface hover:bg-surface-elevated border border-border hover:border-emerald-500/40 rounded-xl p-4 sm:p-5 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono font-bold text-emerald-400 text-sm group-hover:underline">
                  {audit.count_number}
                </span>
                <div className="flex items-center space-x-1.5">
                  {getStatusBadge(audit.status)}
                  {onShareAudit && audit.status !== 'completed' && audit.status !== 'cancelled' && (
                    <button
                      type="button"
                      title={t('locations.shareSession')}
                      onClick={(e) => {
                        e.stopPropagation();
                        onShareAudit(audit);
                      }}
                      className="p-1 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition"
                    >
                      <LinkIcon className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {isAdmin && onDeleteAudit && (
                    <button
                      type="button"
                      title={t('audits.deleteAuditTicket')}
                      onClick={async (e) => {
                        e.stopPropagation();
                        const ok = await dialog.confirm(t('audits.deleteAuditTicketConfirm'), 'danger');
                        if (ok) {
                          onDeleteAudit(audit);
                        }
                      }}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2 mb-2 flex-wrap gap-y-1">
                <span className="inline-flex items-center space-x-1 text-[11px] px-2 py-0.5 rounded-md bg-surface-elevated border border-border text-slate-300 font-medium">
                  <Layers className="w-3 h-3 text-slate-400" />
                  <span>{getScopeLabel(audit.scope_type)}</span>
                </span>
                {audit.is_blind && (
                  <span className="inline-flex items-center space-x-1 text-[11px] px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 font-medium">
                    <EyeOff className="w-3 h-3" />
                    <span>{t('audits.blindAudit')}</span>
                  </span>
                )}
              </div>

              <div className="text-xs text-foreground font-semibold line-clamp-1 mb-1">
                {audit.location_name || t('audits.datacenterFloor')}
              </div>

              {audit.notes && (
                <p className="text-xs text-slate-400 line-clamp-2 mt-1 italic">
                  "{audit.notes}"
                </p>
              )}

              {audit.assignees && audit.assignees.length > 0 ? (
                <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
                  <span className="text-[10px] text-foreground-subtle flex items-center gap-1">
                    <UserCheck className="w-3 h-3 text-emerald-500 shrink-0" />
                    {t('audits.assignedAuditors')}:
                  </span>
                  <div className="flex items-center -space-x-1">
                    {audit.assignees.slice(0, 3).map((a) => (
                      <div
                        key={a.id}
                        title={`${a.full_name || a.username} (${a.role})`}
                        className="w-5 h-5 rounded-full bg-surface-elevated text-emerald-500 font-bold text-[9px] flex items-center justify-center border border-border shrink-0 shadow-sm"
                      >
                        {(a.full_name || a.username).slice(0, 1).toUpperCase()}
                      </div>
                    ))}
                    {audit.assignees.length > 3 && (
                      <div className="w-5 h-5 rounded-full bg-surface-elevated text-foreground-muted font-semibold text-[9px] flex items-center justify-center border border-border shrink-0">
                        +{audit.assignees.length - 3}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-2 text-[10px] text-foreground-subtle italic flex items-center gap-1">
                  <Users className="w-3 h-3 shrink-0" />
                  <span>{t('audits.unassignedAuditorsDesc')}</span>
                </div>
              )}
            </div>


            <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs font-semibold text-slate-400 group-hover:text-emerald-400">
              <span className="flex items-center space-x-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatDate(audit.started_at)}</span>
              </span>
              <div className="flex items-center space-x-1">
                <span>{t('audits.viewSessionDetails')}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-surface rounded-xl border border-border overflow-hidden">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          startIndex={startIndex}
          endIndex={endIndex}
          pageSize={pageSize}
          onPageChange={goToPage}
          onPageSizeChange={setPageSize}
        />
      </div>
    </div>
  );
};
