import { MovementLedgerEntry } from './index';

export interface TransactionGroup {
  id: string; // reference_ticket or fallback TX-xxxx
  reference_ticket?: string;
  transfer_id?: string;
  movement_type: string;
  timestamp: string;
  user_name: string;
  performed_by_user_id: string;
  source_name_path?: string;
  dest_name_path?: string;
  has_multiple_destinations: boolean;
  total_quantity: number;
  item_count: number;
  notes?: string;
  items: MovementLedgerEntry[];
}

export function groupLedgerTransactions(entries: MovementLedgerEntry[]): TransactionGroup[] {
  const groups = new Map<string, TransactionGroup>();

  for (const entry of entries) {
    const key = (entry.reference_ticket && entry.reference_ticket.trim()) || `TX-${entry.id.slice(0, 8)}`;

    if (!groups.has(key)) {
      groups.set(key, {
        id: key,
        reference_ticket: entry.reference_ticket,
        transfer_id: entry.transfer_id,
        movement_type: entry.movement_type,
        timestamp: entry.timestamp,
        user_name: entry.user_name || 'System',
        performed_by_user_id: entry.performed_by_user_id,
        source_name_path: entry.source_name_path,
        dest_name_path: entry.dest_name_path,
        has_multiple_destinations: false,
        total_quantity: Math.abs(entry.quantity || 1),
        item_count: 1,
        notes: entry.notes,
        items: [entry],
      });
    } else {
      const g = groups.get(key)!;
      g.items.push(entry);
      g.item_count += 1;
      g.total_quantity += Math.abs(entry.quantity || 1);

      if (entry.dest_name_path && g.dest_name_path && entry.dest_name_path !== g.dest_name_path) {
        g.has_multiple_destinations = true;
      } else if (!g.dest_name_path && entry.dest_name_path) {
        g.dest_name_path = entry.dest_name_path;
      }

      if (!g.source_name_path && entry.source_name_path) {
        g.source_name_path = entry.source_name_path;
      }

      if (!g.notes && entry.notes) {
        g.notes = entry.notes;
      }
    }
  }

  return Array.from(groups.values());
}
