import React from 'react';
import { QrCode, Layers, Box, Server, ClipboardList, PackagePlus } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { useAppNavigation } from '../../context/NavigationContext';

export const DashboardActionDock: React.FC = () => {
  const { t } = useI18n();
  const { navigateToView } = useAppNavigation();

  const actions = [
    {
      id: 'scanner',
      title: t('nav.scanner'),
      desc: t('dashboard.rapidInboundDesc'),
      icon: <QrCode className="w-4 h-4 text-emerald-400" />,
      bg: 'bg-emerald-500/10 border-emerald-500/20 hover:border-emerald-500/40',
    },
    {
      id: 'procurement',
      title: t('dashboard.rapidInbound'),
      desc: t('procurement.receiveItem'),
      icon: <PackagePlus className="w-4 h-4 text-teal-400" />,
      bg: 'bg-teal-500/10 border-teal-500/20 hover:border-teal-500/40',
    },
    {
      id: 'locations',
      title: t('dashboard.rackVisualizer'),
      desc: t('dashboard.rackVisualizerDesc'),
      icon: <Layers className="w-4 h-4 text-sky-400" />,
      bg: 'bg-sky-500/10 border-sky-500/20 hover:border-sky-500/40',
    },
    {
      id: 'assets',
      title: t('dashboard.newAsset'),
      desc: t('dashboard.newAssetDesc'),
      icon: <Server className="w-4 h-4 text-purple-400" />,
      bg: 'bg-purple-500/10 border-purple-500/20 hover:border-purple-500/40',
    },
    {
      id: 'inventory',
      title: t('modules.inventory.intakeStock'),
      desc: t('modules.inventory.title'),
      icon: <Box className="w-4 h-4 text-amber-400" />,
      bg: 'bg-amber-500/10 border-amber-500/20 hover:border-amber-500/40',
    },
    {
      id: 'audits',
      title: t('dashboard.newAudit'),
      desc: t('dashboard.newAuditDesc'),
      icon: <ClipboardList className="w-4 h-4 text-rose-400" />,
      bg: 'bg-rose-500/10 border-rose-500/20 hover:border-rose-500/40',
    },
  ];

  return (
    <div className="bg-surface rounded-2xl border border-border p-4 sm:p-5 shadow-sm">
      <h3 className="font-bold text-foreground tracking-wide pb-3 border-b border-border text-sm mb-3.5">
        {t('dashboard.quickActions')}
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {actions.map((act) => (
          <button
            key={act.id}
            type="button"
            onClick={() => navigateToView(act.id)}
            className={`p-3 rounded-xl border text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow group flex flex-col justify-between ${act.bg}`}
          >
            <div className="p-2 rounded-lg bg-surface border border-border w-fit mb-2 group-hover:scale-105 transition-transform">
              {act.icon}
            </div>
            <div>
              <span className="text-xs font-bold text-foreground block truncate group-hover:text-emerald-400 transition-colors">
                {act.title}
              </span>
              <span className="text-[10px] text-slate-400 truncate block mt-0.5">
                {act.desc}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
