import { ColorVariant, colorTokens } from './colors';

export interface StatusConfig {
  label: string;
  variant: ColorVariant;
  colorClasses: string;
}

export function resolveStatusVariant(status: string): StatusConfig {
  const s = (status || '').toLowerCase();

  // Completed / Success / Approved
  if (['completed', 'approved', 'paid', 'optimal', 'in_stock', 'active', 'matched'].includes(s)) {
    const v: ColorVariant = 'emerald';
    return {
      label: s === 'in_stock' ? 'In Stock' : s.replace(/_/g, ' '),
      variant: v,
      colorClasses: `${colorTokens.variant[v].bg} ${colorTokens.variant[v].text} ${colorTokens.variant[v].border}`,
    };
  }

  // In Progress / Pending / Warning
  if (['pending_approval', 'in_progress', 'partially_paid', 'low_stock', 'reserved', 'in_repair'].includes(s)) {
    const v: ColorVariant = s === 'low_stock' || s === 'pending_approval' ? 'amber' : 'sky';
    return {
      label: s === 'low_stock' ? 'Low Stock' : s.replace(/_/g, ' '),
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

  // Danger / Void / Out of stock
  if (['cancelled', 'void', 'rejected', 'out_of_stock', 'decommissioned', 'decommission'].includes(s)) {
    const v: ColorVariant = 'rose';
    return {
      label: s === 'out_of_stock' ? 'Out of Stock' : s.replace(/_/g, ' '),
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
