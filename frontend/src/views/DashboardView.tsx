import React, { useEffect, useState } from 'react';
import { Server, Activity, AlertTriangle, Clock, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { MovementLedgerEntry, Asset, Item, Location } from '../types';
import { request } from '../lib/api';
import { useI18n } from '../i18n/useI18n';

export const DashboardView: React.FC<{ onNavigate: (v: string) => void }> = ({ onNavigate }) => {
  const { t, formatDateTime } = useI18n();
  const [recentMovements, setRecentMovements] = useState<MovementLedgerEntry[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [movementsRes, assetsRes, itemsRes, locsRes] = await Promise.all([
          request<MovementLedgerEntry[]>('/api/v1/ledger/recent?limit=6').catch(() => []),
          request<Asset[]>('/api/v1/assets').catch(() => []),
          request<Item[]>('/api/v1/items').catch(() => []),
          request<Location[]>('/api/v1/locations/tree').catch(() => []),
        ]);
        setRecentMovements(movementsRes || []);
        setAssets(assetsRes || []);
        setItems(itemsRes || []);
        setLocations(locsRes || []);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  // Compute Live Metrics
  const totalAssets = assets.length;
  const deployedAssets = assets.filter((a) => a.status === 'deployed').length;
  const inStockAssets = assets.filter((a) => a.status === 'in_stock').length;

  // Rack U Capacity Computation
  const rackLocations = locations.filter((l) => l.location_type === 'rack');
  const totalRackUnits = rackLocations.reduce((acc, r) => acc + (r.capacity_total || 42), 0);
  const occupiedRackUnits = assets
    .filter((a) => a.rack_unit_height && a.rack_unit_height > 0)
    .reduce((acc, a) => acc + (a.rack_unit_height || 0), 0);
  const occupancyPercentage = totalRackUnits > 0 ? ((occupiedRackUnits / totalRackUnits) * 100).toFixed(1) : '0.0';

  // Low Stock Items (< min_stock_alert)
  const lowStockItems = items.filter((i) => i.total_on_hand <= i.min_stock_alert);

  // Warranty Alerts (Expired or within 90 days)
  const now = new Date();
  const ninetyDaysFromNow = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
  const warrantyAlerts = assets.filter((a) => {
    if (!a.warranty_expiry) return false;
    const expiry = new Date(a.warranty_expiry);
    return expiry <= ninetyDaysFromNow;
  });

  // Top Level Spatial Rooms
  const roomNodes = locations.filter((l) => l.location_type === 'room' || l.location_type === 'cage' || l.location_type === 'facility');

  return (
    <div className="space-y-6">
      {/* 4 Dynamic Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-surface rounded-xl border border-border p-5 shadow-lg card-hover">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-bold tracking-wider">{t('dashboard.totalAssets')}</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Server className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-white">{totalAssets}</span>
            <span className="text-xs text-emerald-400 block mt-1 font-medium">
              🟢 {t('dashboard.deployedCount', { count: deployedAssets })} | 🟣 {t('dashboard.inStockCount', { count: inStockAssets })}
            </span>
          </div>
        </div>

        <div className="bg-surface rounded-xl border border-border p-5 shadow-lg card-hover">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-bold tracking-wider">{t('dashboard.rackOccupancy')}</span>
            <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-white">{occupancyPercentage}%</span>
            <span className="text-xs text-slate-400 block mt-1">
              {t('dashboard.allocatedUnits', { used: occupiedRackUnits, total: totalRackUnits || 42 })}
            </span>
          </div>
        </div>

        <div className="bg-surface rounded-xl border border-border p-5 shadow-lg card-hover">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-bold tracking-wider">{t('dashboard.lowStockSkus')}</span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-white">{lowStockItems.length} SKUs</span>
            <span className="text-xs text-amber-400 block mt-1 font-medium truncate">
              {lowStockItems.length > 0
                ? `⚠️ ${lowStockItems.map((i) => i.sku).slice(0, 2).join(', ')}`
                : `✅ ${t('inventory.optimalStock')}`}
            </span>
          </div>
        </div>

        <div className="bg-surface rounded-xl border border-border p-5 shadow-lg card-hover">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-bold tracking-wider">{t('dashboard.warrantyAlerts')}</span>
            <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-white">{warrantyAlerts.length} Units</span>
            <span className="text-xs text-rose-400 block mt-1 font-medium">
              {warrantyAlerts.length > 0 ? t('dashboard.warrantyNotice') : '✅ All hardware under warranty'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Spatial Topology + Quick Launchpad */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Datacenter Spatial Capacity */}
        <div className="lg:col-span-2 bg-surface rounded-xl border border-border p-6 shadow-lg">
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <h3 className="font-bold text-white tracking-wide">{t('dashboard.spatialCapacity')}</h3>
            <button onClick={() => onNavigate('locations')} className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center">
              {t('dashboard.viewAllLocations')} <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {roomNodes.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs">No spatial rooms configured yet.</div>
            ) : (
              roomNodes.slice(0, 3).map((room) => {
                const roomAssets = assets.filter((a) => a.location_id === room.id);
                return (
                  <div key={room.id} className="bg-surface-elevated p-4 rounded-lg border border-border">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="font-bold text-white">{room.name}</span>
                      <span className="font-mono text-emerald-400 font-semibold">{t('dashboard.assetsCount', { count: roomAssets.length })}</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all"
                        style={{ width: `${Math.min(100, Math.max(15, roomAssets.length * 15))}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Quick Launchpad */}
        <div className="bg-surface rounded-xl border border-border p-6 shadow-lg flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-white tracking-wide pb-4 border-b border-border">{t('dashboard.quickActions')}</h3>
            <div className="mt-4 space-y-2.5">
              <button
                onClick={() => onNavigate('scanner')}
                className="w-full text-left p-3 rounded-lg bg-surface-elevated hover:bg-emerald-500/10 border border-border hover:border-emerald-500/30 transition-all group"
              >
                <span className="text-sm font-semibold text-white group-hover:text-emerald-400 block">{t('dashboard.rapidInbound')}</span>
                <span className="text-xs text-slate-400">{t('dashboard.rapidInboundDesc')}</span>
              </button>
              <button
                onClick={() => onNavigate('locations')}
                className="w-full text-left p-3 rounded-lg bg-surface-elevated hover:bg-sky-500/10 border border-border hover:border-sky-500/30 transition-all group"
              >
                <span className="text-sm font-semibold text-white group-hover:text-sky-400 block">{t('dashboard.rackVisualizer')}</span>
                <span className="text-xs text-slate-400">{t('dashboard.rackVisualizerDesc')}</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-border flex items-center space-x-2 text-[11px] text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>{t('dashboard.telemetryNotice')}</span>
          </div>
        </div>
      </div>

      {/* Live Movement Ledger Stream */}
      <div className="bg-surface rounded-xl border border-border p-6 shadow-lg">
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <h3 className="font-bold text-white tracking-wide">{t('dashboard.movementLedger')}</h3>
          <button
            onClick={() => onNavigate('transactions')}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
          >
            <span>{t('transactions.viewFullHistory')}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {isLoading ? (
            <div className="text-center py-6 text-slate-400 text-sm">{t('common.loading')}</div>
          ) : recentMovements.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-sm">No transactions recorded in movement_ledger yet.</div>
          ) : (
            recentMovements.map((entry) => (
              <div key={entry.id} className="bg-surface-elevated p-3 rounded-lg border border-border flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-white capitalize mr-2">[{entry.movement_type}]</span>
                  <span className="text-slate-300">{entry.notes || 'Inventory movement'}</span>
                </div>
                <span className="text-slate-500 font-mono">{formatDateTime(entry.timestamp)}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
