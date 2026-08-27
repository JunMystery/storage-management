import { Item } from '../types';

export function formatStockQty(qty: number): string {
  if (Number.isInteger(qty)) {
    return qty.toString();
  }
  return qty.toFixed(2).replace(/\.?0+$/, '');
}

export function formatSpoolBreakdown(qty: number, item: Item): string | null {
  if (!item.package_unit || !item.package_size || item.package_size <= 0) {
    return null;
  }

  const fullPackages = Math.floor(qty / item.package_size);
  const remainder = qty % item.package_size;

  if (fullPackages > 0 && remainder > 0.001) {
    return `${fullPackages} ${item.package_unit}s + ${formatStockQty(remainder)} ${item.unit_of_measure}`;
  }
  if (fullPackages > 0 && remainder <= 0.001) {
    return `${fullPackages} ${item.package_unit}${fullPackages > 1 ? 's' : ''}`;
  }
  if (fullPackages === 0 && remainder > 0.001) {
    return `0 ${item.package_unit}s + ${formatStockQty(remainder)} ${item.unit_of_measure}`;
  }
  return null;
}

export function formatFullStockDisplay(qty: number, item: Item): string {
  const base = `${formatStockQty(qty)} ${item.unit_of_measure}`;
  const breakdown = formatSpoolBreakdown(qty, item);
  if (breakdown) {
    return `${base} (${breakdown})`;
  }
  return base;
}
