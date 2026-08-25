import React, { useEffect, useState } from 'react';
import {
  ClipboardCheck,
  Plus,
  RefreshCw,
  Search,
  Clock,
  ArrowRight,
  X,
  AlertCircle,
} from 'lucide-react';
import { CycleCount, Location } from '../types';
import { request } from '../lib/api';
import { AuditDetailView } from '../components/audit/AuditDetailView';

export const AuditView: React.FC = () => {
  const [audits, setAudits] = useState<CycleCount[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isStartModalOpen, setIsStartModalOpen] = useState<boolean>(false);
  const [selectedAuditId, setSelectedAuditId] = useState<string | null>(null);

  const [targetLocationId, setTargetLocationId] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [auditRes, locRes] = await Promise.all([
        request<CycleCount[]>('/api/v1/audits'),
        request<Location[]>('/api/v1/locations/tree'),
      ]);
      setAudits(auditRes || []);
      const locList = locRes || [];
      setLocations(locList);
      if (locList.length > 0 && !targetLocationId) {
        setTargetLocationId(locList[0].id);
      }
    } catch (err) {
      console.error('Failed to load audit sessions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStartAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetLocationId) {
      setModalError('Target location is required');
      return;
    }
    setIsStarting(true);
    setModalError(null);
    try {
      const newAudit = await request<CycleCount>('/api/v1/audits', {
        method: 'POST',
        body: JSON.stringify({ target_location_id: targetLocationId, notes }),
      });
      setIsStartModalOpen(false);
      setNotes('');
      loadData();
      if (newAudit?.id) {
        setSelectedAuditId(newAudit.id);
      }
    } catch (err: any) {
      setModalError(err?.message || 'Failed to start audit session');
    } finally {
      setIsStarting(false);
    }
  };

  const activeAudit = audits.find((a) => a.id === selectedAuditId);

  if (activeAudit) {
    return (
      <AuditDetailView
        audit={activeAudit}
        onBack={() => setSelectedAuditId(null)}
        onRefresh={loadData}
      />
    );
  }

  const filteredAudits = audits.filter(
    (a) =>
      a.count_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.location_name && a.location_name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-wide flex items-center space-x-2.5">
            <ClipboardCheck className="w-6 h-6 text-emerald-400" />
            <span>Cycle Counts & Physical Auditing</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Conduct periodic physical inventory counts and reconcile expected vs scanned equipment.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={loadData}
            title="Refresh sessions"
            className="p-2 rounded-lg bg-surface border border-border text-slate-400 hover:text-white hover:bg-surface-elevated transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsStartModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-900/30 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Start New Audit</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface border border-border rounded-xl p-4 shadow-md flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by session number or room..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-elevated border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="text-xs text-slate-400">
          Sessions: <span className="font-mono text-white font-bold">{audits.length}</span>
        </div>
      </div>

      {/* Sessions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          <div className="col-span-full text-center py-12 text-slate-400">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            Loading audit sessions...
          </div>
        ) : filteredAudits.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-400 bg-surface border border-border rounded-xl">
            <ClipboardCheck className="w-8 h-8 mx-auto mb-2 opacity-40" />
            No audit sessions found.
          </div>
        ) : (
          filteredAudits.map((audit) => (
            <div
              key={audit.id}
              onClick={() => setSelectedAuditId(audit.id)}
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

      {/* Start Audit Modal */}
      {isStartModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-surface border border-border rounded-xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface-elevated/40">
              <h3 className="text-base font-bold text-white tracking-wide">📋 Start New Cycle Count</h3>
              <button onClick={() => setIsStartModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleStartAudit} className="p-6 space-y-4">
              {modalError && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Location / Room *</label>
                <select
                  value={targetLocationId}
                  onChange={(e) => setTargetLocationId(e.target.value)}
                  className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                >
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name_path || loc.name} ({loc.location_type})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Audit Notes</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Q3 Physical Floor Audit"
                  className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsStartModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-surface-elevated"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isStarting}
                  className="px-5 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50"
                >
                  {isStarting ? 'Starting...' : 'Start Audit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
