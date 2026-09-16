import React, { useState, useEffect } from 'react';
import { Item, MovementLedgerEntry } from '../../../types';
import { request } from '../../../lib/api';
import { MapPin } from 'lucide-react';
import { formatStockQty } from '../../../lib/formatUom';
import { useI18n } from '../../../i18n/useI18n';

interface ItemLocationBalancesTableProps {
  item: Item;
}

interface LocationAggregate {
  locationId: string;
  locationName: string;
  quantity: number;
}

export const ItemLocationBalancesTable: React.FC<ItemLocationBalancesTableProps> = ({ item }) => {
  const { t } = useI18n();
  const [locations, setLocations] = useState<LocationAggregate[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isCancelled = false;
    const loadBalances = async () => {
      setLoading(true);
      try {
        const history = await request<MovementLedgerEntry[]>(`/api/v1/ledger?item_id=${item.id}&limit=100`);
        if (isCancelled) return;

        if (Array.isArray(history) && history.length > 0) {
          const map = new Map<string, { name: string; qty: number }>();
          for (const tx of history) {
            const destId = tx.dest_location_id || 'default';
            const destName = tx.dest_name_path || tx.dest_location_id || t('details.unassignedLocation');
            const prev = map.get(destId) || { name: destName, qty: 0 };
            prev.qty += tx.quantity;
            map.set(destId, prev);
          }

          const aggs: LocationAggregate[] = Array.from(map.entries())
            .filter(([_, data]) => data.qty > 0)
            .map(([id, data]) => ({
              locationId: id,
              locationName: data.name,
              quantity: data.qty,
            }));

          setLocations(aggs);
        } else {
          setLocations([
            {
              locationId: 'main',
              locationName: item.category_path || t('details.unassignedLocation'),
              quantity: item.total_on_hand,
            },
          ]);
        }
      } catch {
        setLocations([
          {
            locationId: 'main',
            locationName: item.category_path || t('details.unassignedLocation'),
            quantity: item.total_on_hand,
          },
        ]);
      } finally {
        if (!isCancelled) setLoading(false);
      }
    };

    loadBalances();
    return () => {
      isCancelled = true;
    };
  }, [item.id, item.total_on_hand, item.category_path, t]);

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-400 text-xs flex items-center justify-center space-x-2">
        <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <span>{t('common.loading')}</span>
      </div>
    );
  }

  return (
    <div className="bg-surface border border-border rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
      <div className="flex items-center justify-between border-b border-border pb-2.5">
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-foreground">{t('details.locationDistribution')}</h2>
        </div>
        <span className="text-xs text-slate-400 font-mono">
          {item.total_on_hand} {item.unit_of_measure} ({t('details.onHandUnits')})
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border/80 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
              <th className="py-2.5 px-3">{t('details.tabLocations')}</th>
              <th className="py-2.5 px-3 text-right">{t('details.onHandUnits')}</th>
              <th className="py-2.5 px-3 text-right">{t('inventory.unit')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {locations.map((loc, idx) => (
              <tr key={idx} className="hover:bg-surface-elevated/40 transition-colors">
                <td className="py-3 px-3 font-medium text-foreground flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <span className="truncate max-w-md">{loc.locationName}</span>
                </td>
                <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400">
                  {formatStockQty(loc.quantity)}
                </td>
                <td className="py-3 px-3 text-right text-slate-400 font-mono">
                  {item.unit_of_measure}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
