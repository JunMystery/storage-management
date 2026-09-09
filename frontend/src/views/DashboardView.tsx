import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw, LayoutDashboard, Radio } from 'lucide-react';
import { MovementLedgerEntry, Asset, Item, Location, Order } from '../types';
import { CycleCount } from '../types/audit';
import { request } from '../lib/api';
import { useI18n } from '../i18n/useI18n';
import { DashboardVitalMetrics } from '../components/dashboard/DashboardVitalMetrics';
import { DashboardAssetDistribution } from '../components/dashboard/DashboardAssetDistribution';
import { DashboardActionCenter } from '../components/dashboard/DashboardActionCenter';
import { DashboardMovementStream } from '../components/dashboard/DashboardMovementStream';

export const DashboardView: React.FC<{ onNavigate?: (v: string) => void }> = () => {
  const { t } = useI18n();
  const [movements, setMovements] = useState<MovementLedgerEntry[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [audits, setAudits] = useState<CycleCount[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [movementsRes, assetsRes, itemsRes, locsRes, ordersRes, auditsRes] = await Promise.all([
        request<MovementLedgerEntry[]>('/api/v1/ledger/recent?limit=50').catch(() => []),
        request<Asset[]>('/api/v1/assets').catch(() => []),
        request<Item[]>('/api/v1/items').catch(() => []),
        request<Location[]>('/api/v1/locations/tree').catch(() => []),
        request<Order[]>('/api/v1/orders').catch(() => []),
        request<CycleCount[]>('/api/v1/audits').catch(() => []),
      ]);
      setMovements(movementsRes || []);
      setAssets(assetsRes || []);
      setItems(itemsRes || []);
      setLocations(locsRes || []);
      setOrders(ordersRes || []);
      setAudits(auditsRes || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Telemetry Aggregations
  const totalAssets = assets.length;
  const deployedAssets = assets.filter((a) => a.status === 'deployed').length;
  const inStockAssets = assets.filter((a) => a.status === 'in_stock').length;
  const totalPowerWatts = assets
    .filter((a) => a.status === 'deployed')
    .reduce((sum, a) => sum + (a.power_watts || 0), 0);

  const rackLocations = locations.filter((l) => l.location_type === 'rack');
  const totalRackUnits = rackLocations.reduce((acc, r) => acc + (r.capacity_total || 42), 0);
  const occupiedRackUnits = assets
    .filter((a) => a.rack_unit_height && a.rack_unit_height > 0)
    .reduce((acc, a) => acc + (a.rack_unit_height || 0), 0);

  const lowStockItems = items.filter((i) => i.total_on_hand <= i.min_stock_alert);

  const ninetyDaysFromNow = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
  const warrantyAssets = assets.filter((a) => {
    if (!a.warranty_expiry) return false;
    return new Date(a.warranty_expiry) <= ninetyDaysFromNow;
  });

  const pendingOrders = orders.filter((o) => o.status === 'pending_approval' || o.status === 'draft');
  const activeAudits = audits.filter((c) => c.status === 'in_progress' || c.status === 'draft');

  return (
    <div className="space-y-4 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <LayoutDashboard className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-foreground">{t('nav.dashboard')}</h1>
            <p className="text-[11px] text-slate-400">{t('dashboard.telemetryNotice')}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-mono">
            <Radio className="w-3 h-3 animate-pulse" />
            <span>LIVE</span>
          </div>
          <button
            type="button"
            onClick={loadDashboardData}
            title={t('common.refresh')}
            className="p-2 rounded-xl bg-surface-elevated hover:bg-surface border border-border text-slate-400 hover:text-foreground transition"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Tier 1: The 4 Vital Signals */}
      <DashboardVitalMetrics
        totalAssets={totalAssets}
        deployedAssets={deployedAssets}
        inStockAssets={inStockAssets}
        occupiedRackUnits={occupiedRackUnits}
        totalRackUnits={totalRackUnits}
        totalPowerWatts={totalPowerWatts}
        totalItemsCount={items.length}
        lowStockItemsCount={lowStockItems.length}
        pendingOrdersCount={pendingOrders.length}
        activeAuditsCount={activeAudits.length}
      />

      {/* Tier 2: Main Command Center (2 Columns: 60% Ledger / 40% Action Center) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7">
          <DashboardMovementStream movements={movements} isLoading={isLoading} />
        </div>
        <div className="lg:col-span-5">
          <DashboardActionCenter
            lowStockItems={lowStockItems}
            warrantyAssets={warrantyAssets}
            pendingOrders={pendingOrders}
            activeAudits={activeAudits}
          />
        </div>
      </div>

      {/* Tier 3: Compact Lifecycle Bar */}
      <DashboardAssetDistribution assets={assets} />
    </div>
  );
};
