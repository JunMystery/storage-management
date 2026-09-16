import React, { useState } from 'react';
import { OrderItem } from '../../types';
import { SKUChip } from '../../components/details/SKUChip';
import { Package, Hash } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { OrderItemSerialsModal } from './order/OrderItemSerialsModal';

interface OrderItemsTableProps {
  items?: OrderItem[];
  currency?: string;
}

export const OrderItemsTable: React.FC<OrderItemsTableProps> = ({ items = [], currency = 'USD' }) => {
  const { t, formatCurrency } = useI18n();
  const [selectedSerialsItem, setSelectedSerialsItem] = useState<OrderItem | null>(null);

  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm space-y-0">
      <div className="p-4 border-b border-border bg-surface-elevated/40 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Package className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-white uppercase tracking-wider">
            {t('procurement.orderLineItems')}
          </span>
        </div>
        <span className="text-[11px] text-slate-400 font-mono">
          {t('procurement.lineItemsCount', { count: items.length })}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="table-head-row">
            <tr>
              <th className="table-head-cell">{t('procurement.itemSku')}</th>
              <th className="table-head-cell">{t('procurement.itemDesc')}</th>
              <th className="table-head-cell">{t('procurement.fulfillmentProgress')}</th>
              <th className="table-head-cell text-right">{t('procurement.unitPrice')}</th>
              <th className="table-head-cell text-right">{t('procurement.subtotal')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-slate-300">
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500 italic">
                  {t('procurement.noLineItems')}
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const req = item.quantity_requested || 1;
                const ful = item.quantity_fulfilled || 0;
                const pct = Math.min(100, Math.round((ful / req) * 100));

                const hasSerials = Boolean(item.serial_numbers && item.serial_numbers.length > 0);

                return (
                  <tr key={item.id} className="hover:bg-surface-elevated/40 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {item.item_sku ? <SKUChip itemOrSku={item.item_sku} /> : <span>-</span>}
                        {hasSerials && (
                          <button
                            type="button"
                            onClick={() => setSelectedSerialsItem(item)}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/30 text-[10px] font-mono transition-colors"
                            title={t('procurement.viewSerials')}
                          >
                            <Hash className="w-3 h-3" />
                            <span>{item.serial_numbers?.length}</span>
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-200 font-medium">
                      {item.item_name || t('inventory.consumables')}
                    </td>
                    <td className="py-3 px-4 min-w-[180px]">
                      <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                        <span className="text-slate-300">
                          {t('procurement.pcsProgress', { ful, req })}
                        </span>
                        <span className={pct === 100 ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                          {pct}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className={'h-full rounded-full transition-all ' + (
                            pct === 100 ? 'bg-emerald-500' : pct > 0 ? 'bg-sky-500' : 'bg-slate-700'
                          )}
                          style={{ width: pct + '%' }}
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-300">
                      {formatCurrency(item.unit_price || 0, currency)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                      {formatCurrency(item.subtotal || (item.unit_price || 0) * ful, currency)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <OrderItemSerialsModal
        isOpen={Boolean(selectedSerialsItem)}
        item={selectedSerialsItem}
        onClose={() => setSelectedSerialsItem(null)}
      />
    </div>
  );
};
