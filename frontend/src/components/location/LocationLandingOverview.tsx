import React, { useMemo } from 'react';
import {
  Server,
  Boxes,
  Plus,
  Layers,
  ArrowRightLeft,
  ChevronRight,
  Inbox,
  PackageCheck,
  Building2,
  Cpu,
} from 'lucide-react';
import { Location, Asset } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { useAppNavigation } from '../../context/NavigationContext';
import { DirectlyPlacedEquipmentTable } from './DirectlyPlacedEquipmentTable';

interface LocationLandingOverviewProps {
  locations: Location[];
  allAssets: Asset[];
  onSelectLocation: (loc: Location) => void;
  onSelectAsset: (asset: Asset) => void;
  onOpenAddModal?: (parentId?: string) => void;
  onOpenMount?: (asset?: Asset, rack?: Location) => void;
  onOpenRelocate?: (asset?: Asset) => void;
}

export const LocationLandingOverview: React.FC<LocationLandingOverviewProps> = ({
  locations,
  allAssets,
  onSelectLocation,
  onSelectAsset,
  onOpenAddModal,
  onOpenMount,
  onOpenRelocate,
}) => {
  const { t } = useI18n();
  const { navigateToView } = useAppNavigation();

  const metrics = useMemo(() => {
    const facilities = locations.filter((l) => !l.parent_id || l.level_depth === 0);
    const rooms = locations.filter((l) => ['room', 'cage'].includes(l.location_type));
    const racks = locations.filter((l) => l.location_type === 'rack');
    const shelves = locations.filter((l) => ['shelf', 'bin'].includes(l.location_type));

    const totalU = racks.reduce((acc, r) => acc + (r.capacity_total || 42), 0);
    const usedU = racks.reduce((acc, r) => acc + (r.capacity_used || 0), 0);
    const freeU = Math.max(0, totalU - usedU);
    const utilPct = totalU > 0 ? Math.round((usedU / totalU) * 100) : 0;

    const placedAssets = allAssets.filter((a) => Boolean(a.location_id));
    const unassignedAssets = allAssets.filter((a) => !a.location_id);

    return {
      facilities,
      roomsCount: rooms.length,
      racksCount: racks.length,
      shelvesCount: shelves.length,
      totalU,
      usedU,
      freeU,
      utilPct,
      placedCount: placedAssets.length,
      unassignedCount: unassignedAssets.length,
      totalAssetsCount: allAssets.length,
    };
  }, [locations, allAssets]);

  const recentEquipment = useMemo(() => {
    return [...allAssets]
      .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
      .slice(0, 10);
  }, [allAssets]);

  return (
    <div className="bg-surface rounded-xl border border-border p-5 shadow-xl flex flex-col h-full overflow-y-auto space-y-5 animate-view-fade">
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <div className="flex items-center space-x-2.5">
            <h1 className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-400" />
              <span>{t('locations.infrastructureOverview')}</span>
            </h1>
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[11px] px-2.5 py-0.5 rounded-full font-semibold font-mono">
              {locations.length} {t('locations.totalSpatialNodes')}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">{t('locations.infrastructureOverviewSubtitle')}</p>
        </div>

        {/* Global Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {onOpenAddModal && (
            <button
              onClick={() => onOpenAddModal()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow transition active:scale-95 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('locations.addLocation')}</span>
            </button>
          )}
          {onOpenMount && (
            <button
              onClick={() => onOpenMount()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-elevated hover:bg-slate-700 text-slate-200 border border-border rounded-xl text-xs font-semibold transition active:scale-95 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t('locations.mountDevice')}</span>
            </button>
          )}
          {onOpenRelocate && (
            <button
              onClick={() => onOpenRelocate()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-elevated hover:bg-slate-700 text-slate-200 border border-border rounded-xl text-xs font-semibold transition active:scale-95 cursor-pointer"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-sky-400" />
              <span>{t('locations.relocate')}</span>
            </button>
          )}
          <button
            onClick={() => navigateToView('po-staging')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-elevated hover:bg-slate-700 text-slate-200 border border-border rounded-xl text-xs font-semibold transition active:scale-95 cursor-pointer"
            title="PO Inbound Intake Dock"
          >
            <Inbox className="w-3.5 h-3.5 text-amber-400" />
            <span>PO Dock</span>
          </button>
          <button
            onClick={() => navigateToView('staging-intake')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-elevated hover:bg-slate-700 text-slate-200 border border-border rounded-xl text-xs font-semibold transition active:scale-95 cursor-pointer"
            title="Staging Putaway & Allocation Dock"
          >
            <PackageCheck className="w-3.5 h-3.5 text-purple-400" />
            <span>Putaway</span>
          </button>
        </div>
      </div>

      {/* 2. Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-surface-elevated/40 border border-border">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{t('locations.facilitiesAndSites')}</span>
            <Building2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white">{metrics.facilities.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">{metrics.roomsCount} {t('locations.room')}s & Cages</div>
        </div>

        <div className="p-3.5 rounded-xl bg-surface-elevated/40 border border-border">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{t('locations.totalRacksCapacity')}</span>
            <Server className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white">{metrics.racksCount} <span className="text-xs text-slate-400 font-normal">Racks</span></div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center justify-between">
            <span>{metrics.usedU} / {metrics.totalU} U</span>
            <span className="text-sky-400 font-bold font-mono">{metrics.utilPct}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mt-1 overflow-hidden">
            <div className="bg-sky-400 h-1.5 rounded-full" style={{ width: `${metrics.utilPct}%` }} />
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-surface-elevated/40 border border-border">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{t('locations.storageShelvesBins')}</span>
            <Boxes className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white">{metrics.shelvesCount}</div>
          <div className="text-[11px] text-slate-500 mt-1">Direct storage shelves & bins</div>
        </div>

        <div className="p-3.5 rounded-xl bg-surface-elevated/40 border border-border">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{t('assets.title')}</span>
            <Cpu className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white">{metrics.totalAssetsCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            <span className="text-emerald-400 font-semibold">{metrics.placedCount} Placed</span> • <span className="text-amber-400 font-semibold">{metrics.unassignedCount} Unassigned</span>
          </div>
        </div>
      </div>

      {/* 3. Facilities Grid Cards */}
      <div className="space-y-2">
        <h2 className="text-xs uppercase font-bold text-slate-400 tracking-wider">
          {t('locations.facilitiesAndSites')} ({metrics.facilities.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {metrics.facilities.map((fac) => {
            const childCount = locations.filter((l) => l.parent_id === fac.id).length;
            return (
              <div
                key={fac.id}
                onClick={() => onSelectLocation(fac)}
                className="p-4 rounded-xl bg-surface-elevated/60 hover:bg-surface-elevated border border-border hover:border-emerald-500/50 cursor-pointer transition-all group flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {fac.location_type}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">{fac.code || ''}</span>
                  </div>
                  <div className="font-bold text-sm text-foreground group-hover:text-emerald-400 transition flex items-center justify-between">
                    <span>{fac.name}</span>
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition" />
                  </div>
                </div>
                <div className="pt-3 mt-3 border-t border-border/40 text-[11px] text-slate-400 flex items-center justify-between font-mono">
                  <span>{childCount} child nodes</span>
                  <span className="text-slate-500">Explore &rarr;</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Recent Directly Placed Equipment Table */}
      <div className="space-y-2 pt-2 border-t border-border/60">
        <DirectlyPlacedEquipmentTable
          assets={recentEquipment}
          locationName="Datacenter Topology"
          isLoading={false}
          onSelectAsset={onSelectAsset}
          onOpenMount={onOpenMount ? (a) => onOpenMount(a) : undefined}
          onOpenRelocate={onOpenRelocate ? (a) => onOpenRelocate(a) : undefined}
        />
      </div>
    </div>
  );
};
