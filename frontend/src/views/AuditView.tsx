import React, { useEffect, useState, useMemo } from 'react';
import { ClipboardCheck, Plus, RefreshCw, Search } from 'lucide-react';
import { CycleCount, Location } from '../types';
import { request } from '../lib/api';
import { searchCollection } from '../lib/searchEngine';
import { AuditDetailView } from '../components/audit/AuditDetailView';
import { StartAuditModal } from '../components/audit/StartAuditModal';
import { AuditSessionsGrid } from '../components/audit/AuditSessionsGrid';

const AUDIT_SEARCH_EXTRACTORS = [
  (a: CycleCount) => [a.count_number, a.location_name, a.notes, a.status],
];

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

  const filteredAudits = useMemo(() => {
    return searchCollection(audits, searchQuery, AUDIT_SEARCH_EXTRACTORS);
  }, [audits, searchQuery]);

  if (activeAudit) {
    return (
      <AuditDetailView
        audit={activeAudit}
        onBack={() => setSelectedAuditId(null)}
        onRefresh={loadData}
      />
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white tracking-wide flex items-center space-x-2.5">
            <ClipboardCheck className="w-5 h-5 text-emerald-400" />
            <span>Cycle Counts & Physical Auditing</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Conduct periodic physical inventory counts and reconcile expected vs scanned equipment.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={loadData}
            title="Refresh sessions"
            className="p-2 rounded-lg bg-surface border border-border text-slate-400 hover:text-white hover:bg-surface-elevated transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsStartModalOpen(true)}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-900/30 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Start New Audit</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface border border-border rounded-xl p-3 shadow-md flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by session number or room..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-elevated border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="text-xs text-slate-400">
          Sessions: <span className="font-mono text-white font-bold">{filteredAudits.length}</span>
        </div>
      </div>

      <AuditSessionsGrid
        audits={filteredAudits}
        isLoading={isLoading}
        onSelectAudit={(id) => setSelectedAuditId(id)}
      />

      <StartAuditModal
        isOpen={isStartModalOpen}
        locations={locations}
        targetLocationId={targetLocationId}
        notes={notes}
        isStarting={isStarting}
        modalError={modalError}
        onTargetLocationChange={setTargetLocationId}
        onNotesChange={setNotes}
        onClose={() => setIsStartModalOpen(false)}
        onSubmit={handleStartAudit}
      />
    </div>
  );
};
