import React from 'react';
import { Sliders } from 'lucide-react';
import { Item } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { JsonAttributeGrid } from '../common/JsonAttributeGrid';

interface ItemDetailOverviewTabProps {
  item: Item;
  parsedCustomAttributes: Record<string, any>;
  hasUniqueSpecs: boolean;
}

export const ItemDetailOverviewTab: React.FC<ItemDetailOverviewTabProps> = ({
  item,
  parsedCustomAttributes,
  hasUniqueSpecs,
}) => {
  const { t } = useI18n();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        <div className="bg-surface-elevated p-2.5 rounded-xl border border-border">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">{t('inventory.onHand')}</span>
          <span className="text-base font-bold font-mono text-emerald-400 mt-0.5 block">{item.total_on_hand}</span>
        </div>
        <div className="bg-surface-elevated p-2.5 rounded-xl border border-border">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">{t('catalog.tableType')}</span>
          <span className="text-xs font-semibold text-foreground mt-1 block">
            {item.is_serialized ? t('catalog.typeModel') : t('catalog.typePart')}
          </span>
        </div>
        <div className="bg-surface-elevated p-2.5 rounded-xl border border-border">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">{t('inventory.unitOfMeasure')}</span>
          <span className="text-xs font-semibold text-foreground mt-1 block">{item.unit_of_measure}</span>
        </div>
      </div>

      {/* Dynamic Custom Attributes Card Grid */}
      <div className="bg-surface-elevated/40 p-3.5 rounded-xl border border-border space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-teal-400">
          <Sliders className="w-3.5 h-3.5" />
          <span>{t('categories.attributeSchema')}</span>
        </div>
        {Object.keys(parsedCustomAttributes).length === 0 ? (
          <p className="text-[11px] text-slate-500 italic">{t('common.none')}</p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(parsedCustomAttributes).map(([k, v]) => (
              <div key={k} className="p-2 bg-surface rounded-lg border border-border/80">
                <span className="text-[10px] text-slate-400 font-mono block uppercase">{k}</span>
                <span className="text-xs font-semibold text-foreground mt-0.5 block">{String(v)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {hasUniqueSpecs && (
        <div className="bg-surface-elevated/40 p-3.5 rounded-xl border border-border space-y-2">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">{t('catalog.tableSpecs')}</span>
          <JsonAttributeGrid data={item.specs_template} excludeKeys={Object.keys(parsedCustomAttributes)} />
        </div>
      )}
    </div>
  );
};
