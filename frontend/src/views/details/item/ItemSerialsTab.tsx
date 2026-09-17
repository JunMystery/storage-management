import React, { useState, useEffect } from 'react';
import { Item, Asset } from '../../../types';
import { api } from '../../../lib/api';
import { Key, ShieldCheck, Calendar, MapPin, Hash } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';

interface ItemSerialsTabProps {
  item: Item;
}

export const ItemSerialsTab: React.FC<ItemSerialsTabProps> = ({ item }) => {
  const { t, formatDate } = useI18n();
  const [serials, setSerials] = useState<Asset[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isCancelled = false;
    const loadSerials = async () => {
      setLoading(true);
      try {
        const list = await api.getItemSerials(item.id);
        if (!isCancelled) {
          setSerials(list || []);
        }
      } catch (err) {
        console.error('Failed to load item serials:', err);
        if (!isCancelled) {
          setSerials([]);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    loadSerials();
    return () => {
      isCancelled = true;
    };
  }, [item.id]);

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
          <Key className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-foreground">{t('details.serialsListTitle')}</h2>
        </div>
        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          {serials.length} SN
        </span>
      </div>

      {serials.length === 0 ? (
        <div className="p-8 text-center text-slate-400 text-xs bg-surface-elevated/30 rounded-xl border border-dashed border-border/80">
          <p>{t('details.noSerialsAssigned')}</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/80 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-3">{t('details.serialCol')}</th>
                <th className="py-2.5 px-3">{t('details.assetTagCol')}</th>
                <th className="py-2.5 px-3">{t('details.tabLocations')}</th>
                <th className="py-2.5 px-3 text-center">{t('details.statusCol')}</th>
                <th className="py-2.5 px-3 text-right">{t('details.intakeDateCol')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {serials.map((ast) => (
                <tr key={ast.id} className="hover:bg-surface-elevated/40 transition-colors">
                  <td className="py-3 px-3 font-mono font-bold text-foreground flex items-center space-x-1.5">
                    <Hash className="w-3 h-3 text-emerald-400 shrink-0" />
                    <span>{ast.serial_number}</span>
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-400">{ast.asset_tag}</td>
                  <td className="py-3 px-3 text-slate-300">
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                      <span className="truncate max-w-xs">{ast.location_id || t('details.unassignedLocation')}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <ShieldCheck className="w-2.5 h-2.5" />
                      <span>{ast.status}</span>
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right text-slate-400 font-mono text-[11px]">
                    <span className="inline-flex items-center space-x-1">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      <span>{formatDate(ast.created_at)}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
