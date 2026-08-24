import React, { useEffect, useState } from 'react';
import { Server, Activity, AlertTriangle, Clock, ArrowUpRight } from 'lucide-react';
import { MovementLedgerEntry } from '../types';
import { request } from '../lib/api';

export const DashboardView: React.FC<{ onNavigate: (v: string) => void }> = ({ onNavigate }) => {
  const [recentMovements, setRecentMovements] = useState<MovementLedgerEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const movements = await request<MovementLedgerEntry[]>('/api/v1/ledger/recent?limit=6');
        setRecentMovements(movements || []);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  return (
    <div className="space-y-6">
      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-surface rounded-xl border border-border p-5 shadow-lg">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-bold tracking-wider">Total Assets</span>
            <Server className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-white">1,420</span>
            <span className="text-xs text-emerald-400 block mt-1 font-medium">🟢 1,164 Deployed | 🟣 170 In Stock</span>
          </div>
        </div>

        <div className="bg-surface rounded-xl border border-border p-5 shadow-lg">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-bold tracking-wider">Rack U-Occupancy</span>
            <Activity className="w-5 h-5 text-sky-400" />
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-white">78.0%</span>
            <span className="text-xs text-slate-400 block mt-1">1,180 / 1,512 Total Units</span>
          </div>
        </div>

        <div className="bg-surface rounded-xl border border-border p-5 shadow-lg">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-bold tracking-wider">Low-Stock SKUs</span>
            <AlertTriangle className="w-5 h-5 text-amber-400" />
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-white">3 SKUs</span>
            <span className="text-xs text-amber-400 block mt-1 font-medium">⚠️ 10G SFP+, Cat6A 2m</span>
          </div>
        </div>

        <div className="bg-surface rounded-xl border border-border p-5 shadow-lg">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-bold tracking-wider">Warranty Alerts</span>
            <Clock className="w-5 h-5 text-rose-400" />
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-white">12 Units</span>
            <span className="text-xs text-rose-400 block mt-1 font-medium">Support expires &lt; 30 days</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Spatial Heatmap + Quick Launchpad */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Datacenter Spatial Capacity */}
        <div className="lg:col-span-2 bg-surface rounded-xl border border-border p-6 shadow-lg">
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <h3 className="font-bold text-white tracking-wide">🗺️ Datacenter Spatial Capacity</h3>
            <button onClick={() => onNavigate('locations')} className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center">
              View All Racks <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
            </button>
          </div>

          <div className="mt-5 space-y-4">
            <div className="bg-surface-elevated p-4 rounded-lg border border-border">
              <div className="flex justify-between text-sm mb-2">
                <span className="font-bold text-white">Server Room 1</span>
                <span className="font-mono text-emerald-400 font-semibold">85% Full</span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: '85%' }}></div>
              </div>
            </div>

            <div className="bg-surface-elevated p-4 rounded-lg border border-border">
              <div className="flex justify-between text-sm mb-2">
                <span className="font-bold text-white">Staging & Parts Depot</span>
                <span className="font-mono text-sky-400 font-semibold">42% Full</span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-sky-500 h-full rounded-full" style={{ width: '42%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Launchpad */}
        <div className="bg-surface rounded-xl border border-border p-6 shadow-lg flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-white tracking-wide pb-4 border-b border-border">⚡ Quick Actions</h3>
            <div className="mt-4 space-y-2.5">
              <button
                onClick={() => onNavigate('scanner')}
                className="w-full text-left p-3 rounded-lg bg-surface-elevated hover:bg-emerald-500/10 border border-border hover:border-emerald-500/30 transition-all group"
              >
                <span className="text-sm font-semibold text-white group-hover:text-emerald-400 block">📥 Rapid Inbound Intake</span>
                <span className="text-xs text-slate-400">Scan delivery POs & chassis</span>
              </button>
              <button
                onClick={() => onNavigate('locations')}
                className="w-full text-left p-3 rounded-lg bg-surface-elevated hover:bg-sky-500/10 border border-border hover:border-sky-500/30 transition-all group"
              >
                <span className="text-sm font-semibold text-white group-hover:text-sky-400 block">🗄️ Rack Elevation Canvas</span>
                <span className="text-xs text-slate-400">Drag-and-drop mounting visualizer</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Movement Ledger Stream */}
      <div className="bg-surface rounded-xl border border-border p-6 shadow-lg">
        <h3 className="font-bold text-white tracking-wide pb-4 border-b border-border">📜 Real-Time Movement Ledger</h3>
        <div className="mt-4 space-y-3">
          {isLoading ? (
            <div className="text-center py-6 text-slate-400 text-sm">Loading ledger events...</div>
          ) : recentMovements.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-sm">No recent transactions recorded in movement_ledger.</div>
          ) : (
            recentMovements.map((entry) => (
              <div key={entry.id} className="bg-surface-elevated p-3 rounded-lg border border-border flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-white capitalize mr-2">[{entry.movement_type}]</span>
                  <span className="text-slate-300">{entry.notes || 'Inventory movement'}</span>
                </div>
                <span className="text-slate-500 font-mono">{new Date(entry.timestamp).toLocaleTimeString()}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
