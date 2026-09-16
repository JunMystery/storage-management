export interface AssetStatusConfig {
  dotColor: string;
  textColor: string;
  badgeBg: string;
  badgeBorder: string;
  label: string;
}

export function getAssetStatusConfig(status?: string, t?: (key: string) => string): AssetStatusConfig {
  const norm = (status || '').toLowerCase().trim();
  const translate = (key: string, fallback: string) => (t ? t(key) || fallback : fallback);

  switch (norm) {
    case 'in_stock':
    case 'available':
      return {
        dotColor: 'bg-emerald-400',
        textColor: 'text-emerald-400',
        badgeBg: 'bg-emerald-500/10',
        badgeBorder: 'border-emerald-500/30',
        label: translate('assets.inStock', 'In Stock'),
      };
    case 'deployed':
      return {
        dotColor: 'bg-sky-400',
        textColor: 'text-sky-400',
        badgeBg: 'bg-sky-500/10',
        badgeBorder: 'border-sky-500/30',
        label: translate('assets.deployed', 'Deployed'),
      };
    case 'in_repair':
    case 'on_maintenance':
      return {
        dotColor: 'bg-amber-400',
        textColor: 'text-amber-400',
        badgeBg: 'bg-amber-500/10',
        badgeBorder: 'border-amber-500/30',
        label: translate('assets.inRepair', 'In Repair'),
      };
    case 'reserved':
      return {
        dotColor: 'bg-purple-400',
        textColor: 'text-purple-400',
        badgeBg: 'bg-purple-500/10',
        badgeBorder: 'border-purple-500/30',
        label: translate('assets.reserved', 'Reserved'),
      };
    case 'decommissioned':
    case 'disposed':
    case 'broken':
      return {
        dotColor: 'bg-rose-400',
        textColor: 'text-rose-400',
        badgeBg: 'bg-rose-500/10',
        badgeBorder: 'border-rose-500/30',
        label: translate('assets.decommissioned', 'Decommissioned'),
      };
    default:
      return {
        dotColor: 'bg-slate-400',
        textColor: 'text-slate-400',
        badgeBg: 'bg-slate-800',
        badgeBorder: 'border-slate-700',
        label: status || 'Unknown',
      };
  }
}
