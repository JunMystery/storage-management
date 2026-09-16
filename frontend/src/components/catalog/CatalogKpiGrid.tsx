import React from 'react';
import { Layers, Server, Package, Factory } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface CatalogKpiGridProps {
  totalBlueprints: number;
  hardwareModels: number;
  consumableParts: number;
  activeManufacturers: number;
}

export const CatalogKpiGrid: React.FC<CatalogKpiGridProps> = ({
  totalBlueprints,
  hardwareModels,
  consumableParts,
  activeManufacturers,
}) => {
  const { t } = useI18n();

  const cards = [
    {
      title: t('catalog.totalBlueprints'),
      count: totalBlueprints,
      icon: Layers,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/20',
    },
    {
      title: t('catalog.hardwareModels'),
      count: hardwareModels,
      icon: Server,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10 border-indigo-500/20',
    },
    {
      title: t('catalog.consumableParts'),
      count: consumableParts,
      icon: Package,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10 border-amber-500/20',
    },
    {
      title: t('catalog.activeManufacturers'),
      count: activeManufacturers,
      icon: Factory,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10 border-cyan-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="p-3.5 rounded-xl bg-surface border border-border flex items-center space-x-3 transition hover:border-border-focus"
          >
            <div className={`p-2.5 rounded-lg border ${card.bg} ${card.color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-medium text-slate-400 block truncate">
                {card.title}
              </span>
              <span className="text-lg font-bold text-foreground font-mono">
                {card.count}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
