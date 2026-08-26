import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { MovementLedgerEntry, Asset, Item, Location } from '../types';
import { request } from '../lib/api';
import { useI18n } from '../i18n/useI18n';
import { useAppNavigation } from '../context/NavigationContext';
import { DashboardMetricGrid } from '../components/dashboard/DashboardMetricGrid';
import { SpatialCapacitySection } from '../components/dashboard/SpatialCapacitySection';

export const DashboardView: React.FC<{ onNavigate?: (v: string) => void }> = ({ onNavigate: legacyNavigate }) => {
  const { t, formatDateTime } = useI18n();
  const { navigateToView } = useAppNavigation();
  const handleNav = (v: string) => {
    if (legacyNavigate) legacyNavigate(v);
    navigateToView(v);
  };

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

  const totalAssets = assets.length;
  const deployedAssets = assets.filter((a) => a.status === 'deployed').length;
  const inStockAssets = assets.filter((a) => a.status === 'in_stock').length;

  const rackLocations = locations.filter((l) => l.location_type === 'rack');
  const totalRackUnits = rackLocations.reduce((acc, r) => acc + (r.capacity_total || 42), 0);
  const occupiedRackUnits = assets
    .filter((a) => a.rack_unit_height && a.rack_unit_height > 0)
    .reduce((acc, a) => acc + (a.rack_unit_height || 0), 0);
  const occupancyPercentage = totalRackUnits > 0 ? ((occupiedRackUnits / totalRackUnits) * 100).toFixed(1) : '0.0';

  const lowStockItems = items.filter((i) => i.total_on_hand <= i.min_stock_alert);
  const lowStockSummary = lowStockItems.length > 0
    ? `⚠️ ${lowStockItems.map((i) => i.sku).slice(0, 2).join(', ')}`
    : `✅ ${t('inventory.optimalStock')}`;

  const now = new Date();
  const ninetyDaysFromNow = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
  const warrantyAlerts = assets.filter((a) => {
    if (!a.warranty_expiry) return false;
    const expiry = new Date(a.warranty_expiry);
    return expiry <= ninetyDaysFromNow;
  });

  const roomNodes = locations.filter((l) => l.location_type === 'room' || l.location_type === 'cage' || l.location_type === 'facility');

  return (
    <div className="space-y-3.5">
      <DashboardMetricGrid
        totalAssets={totalAssets}
        deployedAssets={deployedAssets}
        inStockAssets={inStockAssets}
        occupancyPercentage={occupancyPercentage}
        occupiedRackUnits={occupiedRackUnits}
        totalRackUnits={totalRackUnits}
        lowStockItemsCount={lowStockItems.length}
        lowStockSummary={lowStockSummary}
        warrantyAlertsCount={warrantyAlerts.length}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
        <SpatialCapacitySection
          roomNodes={roomNodes}
          assets={assets}
          onNavigate={handleNav}
        />

        <div className="bg-surface rounded-xl border border-border p-4 sm:p-5 shadow-lg flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-white tracking-wide pb-3 border-b border-border text-sm">{t('dashboard.quickActions')}</h3>
            <div className="mt-3.5 space-y-2">
              <button
                onClick={() => handleNav('scanner')}
                className="w-full text-left p-3 rounded-lg bg-surface-elevated hover:bg-emerald-500/10 border border-border hover:border-emerald-500/30 transition-all group"
              >
                <span className="text-sm font-semibold text-white group-hover:text-emerald-400 block">{t('dashboard.rapidInbound')}</span>
                <span className="text-xs text-slate-400">{t('dashboard.rapidInboundDesc')}</span>
              </button>
              <button
                onClick={() => handleNav('locations')}
                className="w-full text-left p-3 rounded-lg bg-surface-elevated hover:bg-sky-500/10 border border-border hover:border-sky-500/30 transition-all group"
              >
                <span className="text-sm font-semibold text-white group-hover:text-sky-400 block">{t('dashboard.rackVisualizer')}</span>
                <span className="text-xs text-slate-400">{t('dashboard.rackVisualizerDesc')}</span>
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-border flex items-center space-x-2 text-[11px] text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>{t('dashboard.telemetryNotice')}</span>
          </div>
        </div>
      </div>

      <div className="bg-surface rounded-xl border border-border p-4 sm:p-5 shadow-lg">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <h3 className="font-bold text-white tracking-wide text-sm">{t('dashboard.movementLedger')}</h3>
          <button
            onClick={() => handleNav('transactions')}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
          >
            <span>{t('transactions.viewFullHistory')}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="mt-3.5 space-y-2">
          {isLoading ? (
            <div className="text-center py-6 text-slate-400 text-sm">{t('common.loading')}</div>
          ) : recentMovements.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-sm">No transactions recorded in movement_ledger yet.</div>
          ) : (
            recentMovements.map((entry) => (
              <div key={entry.id} className="bg-surface-elevated p-2.5 rounded-lg border border-border flex items-center justify-between text-xs">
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
