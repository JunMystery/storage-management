import React from 'react';
import { CycleCount } from '../../types';
import { ClipboardCheck, Clock, ArrowRight } from 'lucide-react';

interface AuditSessionsGridProps {
  audits: CycleCount[];
  isLoading: boolean;
  onSelectAudit: (id: string) => void;
}

export const AuditSessionsGrid: React.FC<AuditSessionsGridProps> = ({
  audits,
  isLoading,
  onSelectAudit,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {isLoading ? (
        <div className="col-span-full text-center py-12 text-slate-400">
          <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          Loading audit sessions...
        </div>
      ) : audits.length === 0 ? (
        <div className="col-span-full text-center py-12 text-slate-400 bg-surface border border-border rounded-xl">
          <ClipboardCheck className="w-8 h-8 mx-auto mb-2 opacity-40" />
          No audit sessions found.
        </div>
      ) : (
        audits.map((audit) => (
          <div
            key={audit.id}
            onClick={() => onSelectAudit(audit.id)}
            className="bg-surface hover:bg-surface-elevated border border-border hover:border-emerald-500/40 rounded-xl p-5 shadow-lg transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-emerald-400 text-sm">{audit.count_number}</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${
                  audit.status === 'completed'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                }`}
              >
                {audit.status}
              </span>
            </div>

            <div className="mt-3">
              <div className="text-xs text-white font-medium">{audit.location_name || 'Datacenter Floor'}</div>
              <div className="text-[11px] text-slate-400 mt-1 flex items-center space-x-1">
                <Clock className="w-3 h-3" />
                <span>{new Date(audit.started_at).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs font-semibold text-slate-400 group-hover:text-emerald-400">
              <span>View Session Details</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        ))
      )}
    </div>
  );
};
