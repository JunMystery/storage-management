import React, { useEffect, useState } from 'react';
import { ClipboardCheck, Scan, CheckCircle2, AlertTriangle, Play, Check, Loader2 } from 'lucide-react';
import { CycleCount, Location } from '../types';
import { api, request } from '../lib/api';

export const AuditView: React.FC = () => {
  const [audits, setAudits] = useState<CycleCount[]>([]);
  const [activeAudit, setActiveAudit] = useState<CycleCount | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanInput, setScanInput] = useState('');
  const [scanning, setScanning] = useState(false);
  const [reconciling, setReconciling] = useState(false);

  // Start modal
  const [showStartModal, setShowStartModal] = useState(false);
  const [selectedLocId, setSelectedLocId] = useState('');
  const [auditNotes, setAuditNotes] = useState('');

  const fetchAudits = async () => {
    setLoading(true);
    try {
      const [auditList, locTree] = await Promise.all([
        api.listAudits(),
        request<Location[]>('/api/v1/locations/tree'),
      ]);
      setAudits(auditList || []);
      setLocations(locTree || []);
      if (locTree && locTree.length > 0 && !selectedLocId) {
        setSelectedLocId(locTree[0].id);
      }

      // Auto-select active audit if exists
      const inProgress = auditList?.find((a) => a.status === 'in_progress');
      if (inProgress) {
        const detailed = await api.getAudit(inProgress.id);
        setActiveAudit(detailed);
      } else {
        setActiveAudit(null);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAudits();
  }, []);

  const handleStartAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLocId) return;
    try {
      const cc = await api.startAudit(selectedLocId, auditNotes);
      setShowStartModal(false);
      setActiveAudit(cc);
      fetchAudits();
    } catch (err: any) {
      alert(err.message || 'Failed to start cycle count');
    }
  };

  const handleBarcodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAudit || !scanInput.trim()) return;
    setScanning(true);
    try {
      const updated = await api.recordAuditScan(activeAudit.id, scanInput.trim());
      setActiveAudit(updated);
      setScanInput('');
    } catch (err: any) {
      alert(err.message || 'Scan lookup failed');
    } finally {
      setScanning(false);
    }
  };

  const handleReconcile = async () => {
    if (!activeAudit) return;
    if (!window.confirm('Are you sure you want to reconcile and finalize this audit session? Discrepancies will adjust inventory ledger.')) return;
    setReconciling(true);
    try {
      await api.reconcileAudit(activeAudit.id, 'Session reconciled');
      setActiveAudit(null);
      fetchAudits();
    } catch (err: any) {
      alert(err.message || 'Failed to reconcile audit');
    } finally {
      setReconciling(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <ClipboardCheck className="w-7 h-7 text-indigo-400" />
            Floor Audits & Cycle Count
          </h1>
          <p className="text-sm text-slate-400 mt-1">Verify physical hardware & consumable stock with barcode discrepancy matching.</p>
        </div>
        {!activeAudit && (
          <button
            onClick={() => setShowStartModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-900/20 transition"
          >
            <Play className="w-4 h-4" /> Start New Audit
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 text-indigo-500 animate-spin" /></div>
      ) : activeAudit ? (
        <div className="space-y-6">
          {/* Active Session Card */}
          <div className="bg-slate-900 border border-indigo-500/30 p-6 rounded-2xl shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold font-mono text-indigo-400">{activeAudit.count_number}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 animate-pulse">
                    Audit In Progress
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">Location: <span className="text-slate-200 font-semibold">{activeAudit.location_name || activeAudit.target_location_id}</span> | Auditor: {activeAudit.auditor_name || activeAudit.audited_by_user_id}</p>
              </div>
              <button
                onClick={handleReconcile}
                disabled={reconciling}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-900/20 transition"
              >
                <Check className="w-4 h-4" /> {reconciling ? 'Finalizing...' : 'Reconcile & Finalize Audit'}
              </button>
            </div>

            {/* Barcode Scanner Input */}
            <form onSubmit={handleBarcodeSubmit} className="flex gap-3">
              <div className="relative flex-1">
                <Scan className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Scan or enter Asset Tag / Serial / Item SKU..."
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono shadow-inner"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                disabled={scanning || !scanInput.trim()}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition"
              >
                {scanning ? 'Scanning...' : 'Record Scan'}
              </button>
            </form>

            {/* Audit Items Scanned List */}
            <div className="overflow-hidden rounded-xl border border-slate-800">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-800/80 text-slate-400 uppercase text-[10px] tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-3">Tag / SKU</th>
                    <th className="px-6 py-3">Item Details</th>
                    <th className="px-6 py-3 text-center">Expected</th>
                    <th className="px-6 py-3 text-center">Counted</th>
                    <th className="px-6 py-3 text-center">Discrepancy</th>
                    <th className="px-6 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {activeAudit.items?.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-6 text-slate-500">No items found for this location. Start scanning to add items!</td></tr>
                  ) : (
                    activeAudit.items?.map((it) => {
                      const isMatched = it.discrepancy === 0 && it.counted_qty > 0;
                      return (
                        <tr key={it.id} className="hover:bg-slate-800/30">
                          <td className="px-6 py-3 font-mono font-medium text-slate-200">{it.asset_tag || it.item_sku || 'Unidentified'}</td>
                          <td className="px-6 py-3 text-slate-400">{it.asset_model || it.item_name || it.adjustment_notes || '—'}</td>
                          <td className="px-6 py-3 text-center font-mono">{it.expected_qty}</td>
                          <td className="px-6 py-3 text-center font-mono font-bold text-slate-100">{it.counted_qty}</td>
                          <td className="px-6 py-3 text-center font-mono">
                            <span className={it.discrepancy === 0 ? 'text-emerald-400' : 'text-rose-400 font-bold'}>
                              {it.discrepancy > 0 ? `+${it.discrepancy}` : it.discrepancy}
                            </span>
                          </td>
                          <td className="px-6 py-3 text-right">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              isMatched ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              it.counted_qty === 0 ? 'bg-slate-800 text-slate-400' :
                              'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}>
                              {isMatched ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                              {it.resolution_status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Audits History Table */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-6 border-b border-slate-800">
            <h2 className="text-lg font-bold text-slate-200">Cycle Count History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-800/60 text-slate-400 uppercase text-[10px] tracking-wider font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4">Audit #</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Auditor</th>
                  <th className="px-6 py-4">Started At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {audits.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-8 text-slate-500">No past audit sessions</td></tr>
                ) : (
                  audits.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-800/30 transition">
                      <td className="px-6 py-4 font-mono font-medium text-slate-200">{a.count_number}</td>
                      <td className="px-6 py-4 text-slate-300">{a.location_name || a.target_location_id}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          a.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800 text-slate-400'
                        }`}>{a.status}</span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400">{a.auditor_name || a.audited_by_user_id}</td>
                      <td className="px-6 py-4 text-xs text-slate-400">{new Date(a.started_at).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Start Audit Modal */}
      {showStartModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Play className="w-5 h-5 text-indigo-400" /> Start Cycle Count Audit Session
            </h3>
            <form onSubmit={handleStartAudit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Target Location</label>
                <select
                  value={selectedLocId}
                  onChange={(e) => setSelectedLocId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name} ({loc.location_type}) - {loc.id_path}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Audit Notes / Scope</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Q3 Server Floor physical verification"
                  value={auditNotes}
                  onChange={(e) => setAuditNotes(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowStartModal(false)} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg transition">Start Audit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
