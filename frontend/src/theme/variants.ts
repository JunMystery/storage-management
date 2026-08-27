import { ColorVariant, colorTokens } from './colors';

export interface StatusConfig {
  label: string;
  variant: ColorVariant;
  colorClasses: string;
}

export function resolveStatusVariant(status: string): StatusConfig {
  const s = (status || '').toLowerCase();

  // Completed / Success / Approved / Available
  if (['completed', 'approved', 'paid', 'optimal', 'in_stock', 'available', 'active', 'matched'].includes(s)) {
    const v: ColorVariant = 'emerald';
    return {
      label: s === 'in_stock' ? 'In Stock' : s === 'available' ? 'Available' : s.replace(/_/g, ' '),
      variant: v,
      colorClasses: `${colorTokens.variant[v].bg} ${colorTokens.variant[v].text} ${colorTokens.variant[v].border}`,
    };
  }

  // Deployed
  if (['deployed'].includes(s)) {
    const v: ColorVariant = 'sky';
    return {
      label: 'Deployed',
      variant: v,
      colorClasses: `${colorTokens.variant[v].bg} ${colorTokens.variant[v].text} ${colorTokens.variant[v].border}`,
    };
  }

  // In Progress / Maintenance / Pending / Warning
  if (['pending_approval', 'in_progress', 'partially_paid', 'low_stock', 'reserved', 'in_repair', 'on_maintenance'].includes(s)) {
    const v: ColorVariant = s === 'low_stock' || s === 'pending_approval' || s === 'on_maintenance' || s === 'in_repair' ? 'amber' : 'sky';
    return {
      label: s === 'low_stock' ? 'Low Stock' : s === 'on_maintenance' ? 'On Maintenance' : s.replace(/_/g, ' '),
      variant: v,
      colorClasses: `${colorTokens.variant[v].bg} ${colorTokens.variant[v].text} ${colorTokens.variant[v].border}`,
    };
  }

  // Logistics & Inbound
  if (['inbound_po', 'receive', 'inbound'].includes(s)) {
    const v: ColorVariant = 'emerald';
    return {
      label: 'Inbound PO',
      variant: v,
      colorClasses: `${colorTokens.variant[v].bg} ${colorTokens.variant[v].text} ${colorTokens.variant[v].border}`,
    };
  }

  // Logistics & Outbound
  if (['outbound_dispatch', 'dispatch', 'outbound'].includes(s)) {
    const v: ColorVariant = 'indigo';
    return {
      label: 'Outbound Dispatch',
      variant: v,
      colorClasses: `${colorTokens.variant[v].bg} ${colorTokens.variant[v].text} ${colorTokens.variant[v].border}`,
    };
  }

  // Relocation / Mount
  if (['relocate', 'mount', 'unmount'].includes(s)) {
    const v: ColorVariant = 'cyan';
    return {
      label: s === 'relocate' ? 'Relocation' : s.replace(/_/g, ' '),
      variant: v,
      colorClasses: `${colorTokens.variant[v].bg} ${colorTokens.variant[v].text} ${colorTokens.variant[v].border}`,
    };
  }

  // Danger / Void / Out of stock / Broken / Disposed
  if (['cancelled', 'void', 'rejected', 'out_of_stock', 'decommissioned', 'decommission', 'broken', 'disposed'].includes(s)) {
    const v: ColorVariant = s === 'disposed' || s === 'decommissioned' ? 'slate' : 'rose';
    return {
      label: s === 'out_of_stock' ? 'Out of Stock' : s === 'broken' ? 'Broken' : s === 'disposed' ? 'Disposed' : s.replace(/_/g, ' '),
      variant: v,
      colorClasses: `${colorTokens.variant[v].bg} ${colorTokens.variant[v].text} ${colorTokens.variant[v].border}`,
    };
  }

  // Default fallback
  const v: ColorVariant = 'slate';
  return {
    label: s ? s.replace(/_/g, ' ') : 'Unknown',
    variant: v,
    colorClasses: `${colorTokens.variant[v].bg} ${colorTokens.variant[v].text} ${colorTokens.variant[v].border}`,
  };
}
