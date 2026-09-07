import React, { useState } from 'react';
import { Server, Package, Copy, Check, Eye, Plus, Cpu, Zap, Edit2 } from 'lucide-react';
import { Item } from '../../types';
import { useI18n } from '../../i18n/useI18n';

interface CatalogTableProps {
  items: Item[];
  isLoading: boolean;
  onSelectItem: (item: Item) => void;
  onEditItem: (item: Item) => void;
  onOpenCreate: () => void;
}

export const CatalogTable: React.FC<CatalogTableProps> = ({
  items,
  isLoading,
  onSelectItem,
  onEditItem,
  onOpenCreate,
}) => {
  const { t } = useI18n();
  const [copiedSku, setCopiedSku] = useState<string | null>(null);

  const handleCopy = (sku: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(sku);
    setCopiedSku(sku);
    setTimeout(() => setCopiedSku(null), 1500);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12 bg-surface rounded-2xl border border-border">
        <div className="flex items-center space-x-3 text-slate-400">
          <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-mono">{t('common.loading')}</span>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-16 px-4 bg-surface rounded-2xl border border-border">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-3 border border-emerald-500/20">
          <Server className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-bold text-foreground mb-1">{t('catalog.emptyTitle')}</h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">{t('catalog.emptySubtitle')}</p>
        <button
          onClick={onOpenCreate}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>{t('catalog.declareNew')}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-surface rounded-2xl border border-border overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-border bg-surface-elevated text-slate-400 font-semibold select-none">
              <th className="py-3 px-3.5">{t('catalog.tableType')}</th>
              <th className="py-3 px-3.5">{t('catalog.tableSku')}</th>
              <th className="py-3 px-3.5">{t('catalog.tableName')}</th>
              <th className="py-3 px-3.5">{t('catalog.tableCategory')}</th>
              <th className="py-3 px-3.5">{t('catalog.tableSpecs')}</th>
              <th className="py-3 px-3.5 text-right">{t('catalog.tableStockOnHand')}</th>
              <th className="py-3 px-3.5 text-right">{t('catalog.tableActions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {items.map((item) => {
              const isAsset = item.is_serialized;
              return (
                <tr
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className="hover:bg-surface-elevated/60 transition cursor-pointer group"
                >
                  <td className="py-3 px-3.5 whitespace-nowrap">
                    {isAsset ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        <Server className="w-3 h-3" />
                        {t('catalog.typeModel')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        <Package className="w-3 h-3" />
                        {t('catalog.typePart')}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3.5 whitespace-nowrap font-mono">
                    <div className="flex items-center space-x-1.5">
                      <span className="font-semibold text-foreground group-hover:text-emerald-400 transition">
                        {item.sku}
                      </span>
                      <button
                        onClick={(e) => handleCopy(item.sku, e)}
                        title={copiedSku === item.sku ? t('catalog.copied') : t('catalog.copySku')}
                        className="p-1 rounded text-slate-400 hover:text-foreground transition hover:bg-surface-elevated"
                      >
                        {copiedSku === item.sku ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-3.5">
                    <div className="font-medium text-foreground truncate max-w-xs">{item.name}</div>
                    {item.manufacturer && (
                      <div className="text-[11px] text-slate-400 truncate">{item.manufacturer}</div>
                    )}
                  </td>
                  <td className="py-3 px-3.5 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-surface-elevated border border-border text-slate-300">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-3 px-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      {item.form_factor_u ? (
                        <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-surface-elevated rounded border border-border font-mono text-[10px]">
                          <Cpu className="w-3 h-3 text-indigo-400" /> {item.form_factor_u}U
                        </span>
                      ) : null}
                      {item.power_watts ? (
                        <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-surface-elevated rounded border border-border font-mono text-[10px]">
                          <Zap className="w-3 h-3 text-amber-400" /> {item.power_watts}W
                        </span>
                      ) : null}
                      {item.unit_of_measure ? (
                        <span className="text-[10px] font-mono text-slate-400">
                          {item.unit_of_measure}
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="py-3 px-3.5 whitespace-nowrap text-right">
                    <span
                      className={`font-mono font-bold text-xs ${
                        item.total_on_hand > 0 ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      {item.total_on_hand} {item.unit_of_measure || 'pcs'}
                    </span>
                  </td>
                  <td className="py-3 px-3.5 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end space-x-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditItem(item);
                        }}
                        className="p-1.5 rounded-lg bg-surface-elevated hover:bg-surface text-slate-400 hover:text-indigo-400 border border-border transition inline-flex items-center"
                        title={t('catalog.editItem')}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectItem(item);
                        }}
                        className="p-1.5 rounded-lg bg-surface-elevated hover:bg-surface text-slate-400 hover:text-emerald-400 border border-border transition inline-flex items-center"
                        title={t('catalog.viewDetails')}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
