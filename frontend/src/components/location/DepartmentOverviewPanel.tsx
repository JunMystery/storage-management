import React from 'react';
import { Department, Location, Asset } from '../../types';
import { Building2, Server, Plus, ArrowRight, Layers } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface DepartmentOverviewPanelProps {
  department: Department;
  locations: Location[];
  assets: Asset[];
  canManage?: boolean;
  onSelectLocation: (loc: Location) => void;
  onOpenAddSite: () => void;
}

export const DepartmentOverviewPanel: React.FC<DepartmentOverviewPanelProps> = ({
  department,
  locations,
  assets,
  canManage,
  onSelectLocation,
  onOpenAddSite,
}) => {
  const { t } = useI18n();

  const deptLocations = locations.filter((l) => l.department_id === department.id);
  const deptSites = deptLocations.filter((l) => !l.parent_id || l.level_depth === 0);
  const deptRacks = deptLocations.filter((l) => l.location_type === 'rack');
  const deptAssets = assets.filter((a) => a.department_id === department.id);

  const totalCapU = deptRacks.reduce((acc, r) => acc + (r.capacity_total || 42), 0);
  const totalUsedU = deptRacks.reduce((acc, r) => acc + (r.capacity_used || 0), 0);
  const totalWatts = deptAssets.reduce((acc, a) => acc + (a.power_watts || 0), 0);
  const uUsagePct = totalCapU > 0 ? Math.round((totalUsedU / totalCapU) * 100) : 0;

  return (
    <div className="bg-surface rounded-2xl border border-border p-6 shadow-xl flex flex-col h-full overflow-y-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-400">
            <Building2 className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-foreground tracking-tight">{department.name}</h2>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-surface-hover border border-border text-emerald-400">
                {department.code}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{department.description || t('locations.departmentOverview')}</p>
          </div>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={onOpenAddSite}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-900/20 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t('locations.addLocation')}
          </button>
        )}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-surface-elevated border border-border/80">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{t('locations.directSites')}</span>
          <div className="text-2xl font-bold text-foreground mt-1">{deptSites.length}</div>
          <span className="text-[11px] text-slate-500">{t('locations.childLocationsCount', { count: deptLocations.length })}</span>
        </div>

        <div className="p-4 rounded-xl bg-surface-elevated border border-border/80">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{t('locations.racks')}</span>
          <div className="text-2xl font-bold text-foreground mt-1">{deptRacks.length}</div>
          <span className="text-[11px] text-slate-500">{t('locations.racksCount', { count: deptRacks.length })}</span>
        </div>

        <div className="p-4 rounded-xl bg-surface-elevated border border-border/80">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{t('locations.totalRacksCapacity')}</span>
          <div className="text-2xl font-bold text-emerald-400 mt-1">{totalUsedU} / {totalCapU} U</div>
          <span className="text-[11px] text-slate-500">{uUsagePct}% {t('locations.rackUtilization')}</span>
        </div>

        <div className="p-4 rounded-xl bg-surface-elevated border border-border/80">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{t('locations.devicesAndPower')}</span>
          <div className="text-2xl font-bold text-indigo-400 mt-1">{deptAssets.length} Devices</div>
          <span className="text-[11px] text-slate-500">{totalWatts.toLocaleString()} W {t('locations.activeLoad')}</span>
        </div>
      </div>

      {/* Direct Sites Section */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <Server className="w-4 h-4 text-emerald-400" />
          {t('locations.directSites')} ({deptSites.length})
        </h3>

        {deptSites.length === 0 ? (
          <div className="p-8 text-center bg-surface-elevated/40 border border-dashed border-border rounded-xl text-xs text-slate-400">
            {t('locations.noMatchingLocations')}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {deptSites.map((site) => {
              const siteChildren = deptLocations.filter((l) => l.parent_id === site.id);
              return (
                <div
                  key={site.id}
                  onClick={() => onSelectLocation(site)}
                  className="p-4 rounded-xl bg-surface-elevated hover:bg-surface-hover border border-border hover:border-emerald-500/40 transition cursor-pointer group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface border border-border text-slate-400 uppercase">
                        {site.location_type}
                      </span>
                      {site.code && (
                        <span className="text-[10px] font-mono text-emerald-400 font-semibold">{site.code}</span>
                      )}
                    </div>
                    <h4 className="font-bold text-foreground text-sm mt-2 group-hover:text-emerald-400 transition">
                      {site.name}
                    </h4>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400 pt-3 mt-3 border-t border-border/50">
                    <span className="flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-slate-400" />
                      {t('locations.childLocationsCount', { count: siteChildren.length })}
                    </span>
                    <span className="text-emerald-400 flex items-center gap-1 font-semibold text-[11px] group-hover:translate-x-0.5 transition">
                      {t('locations.explore')} <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
