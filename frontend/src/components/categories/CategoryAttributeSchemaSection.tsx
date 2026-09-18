import React from 'react';
import { Sliders, Plus, X } from 'lucide-react';
import { AttributeSchemaDef } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { ComboBox } from '../common/ComboBox';

interface CategoryAttributeSchemaSectionProps {
  attributes: AttributeSchemaDef[];
  canEdit: boolean;
  onAddAttribute: () => void;
  onUpdateAttribute: (index: number, field: keyof AttributeSchemaDef, value: any) => void;
  onRemoveAttribute: (index: number) => void;
}

export const CategoryAttributeSchemaSection: React.FC<CategoryAttributeSchemaSectionProps> = ({
  attributes,
  canEdit,
  onAddAttribute,
  onUpdateAttribute,
  onRemoveAttribute,
}) => {
  const { t } = useI18n();

  return (
    <div className="pt-2 border-t border-border space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <Sliders className="w-3.5 h-3.5 text-teal-400" />
          <span>{t('categories.attributeSchema')}</span>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={onAddAttribute}
            className="flex items-center gap-1 px-2 py-0.5 text-[11px] text-teal-400 hover:text-teal-300 bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/30 rounded-lg transition-colors"
          >
            <Plus className="w-3 h-3" />
            <span>{t('categories.addAttribute')}</span>
          </button>
        )}
      </div>
      <p className="text-[10px] text-slate-400">{t('categories.attributeSchemaHelp')}</p>

      <div className="space-y-1.5">
        {attributes.map((attr, idx) => (
          <div key={idx} className="flex items-center gap-1.5 p-1.5 bg-surface-elevated/70 rounded-lg border border-border/80">
            <input
              type="text"
              placeholder={t('categories.attrKey')}
              disabled={!canEdit}
              value={attr.key}
              onChange={(e) => onUpdateAttribute(idx, 'key', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
              className="w-24 px-1.5 py-0.5 text-[11px] bg-surface border border-border rounded font-mono text-foreground"
            />
            <input
              type="text"
              placeholder={t('categories.attrLabel')}
              disabled={!canEdit}
              value={attr.label}
              onChange={(e) => onUpdateAttribute(idx, 'label', e.target.value)}
              className="flex-1 px-1.5 py-0.5 text-[11px] bg-surface border border-border rounded text-foreground"
            />
            <ComboBox
              disabled={!canEdit}
              value={attr.type}
              onChange={(val) => onUpdateAttribute(idx, 'type', val)}
              options={[
                { value: 'string', label: t('categories.attrTypeString') },
                { value: 'number', label: t('categories.attrTypeNumber') },
                { value: 'boolean', label: t('categories.attrTypeBoolean') },
                { value: 'select', label: t('categories.attrTypeSelect') },
              ]}
              size="sm"
              searchable={false}
              className="w-24 text-[11px]"
            />
            <input
              type="text"
              placeholder={t('categories.attrUnit')}
              disabled={!canEdit}
              value={attr.unit || ''}
              onChange={(e) => onUpdateAttribute(idx, 'unit', e.target.value)}
              className="w-16 px-1.5 py-0.5 text-[11px] bg-surface border border-border rounded text-foreground"
            />
            {canEdit && (
              <button
                type="button"
                onClick={() => onRemoveAttribute(idx)}
                className="p-1 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
