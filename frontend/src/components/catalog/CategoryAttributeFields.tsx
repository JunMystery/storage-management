import React, { useState, useEffect } from 'react';
import { Category, AttributeSchemaDef } from '../../types';
import { categoryApi } from '../../lib/categoryApi';
import { useI18n } from '../../i18n/useI18n';
import { ComboBox } from '../common/ComboBox';
import { Sliders } from 'lucide-react';

interface CategoryAttributeFieldsProps {
  selectedCategoryId?: string;
  onCategoryChange: (categoryId: string, categoryPath: string) => void;
  customAttributes: Record<string, any>;
  onCustomAttributesChange: (attrs: Record<string, any>) => void;
  fallbackCategoryName?: string;
  hideAttributeInputs?: boolean;
  onPresetsLoaded?: (presets: AttributeSchemaDef[]) => void;
}

export const CategoryAttributeFields: React.FC<CategoryAttributeFieldsProps> = ({
  selectedCategoryId,
  onCategoryChange,
  customAttributes,
  onCustomAttributesChange,
  fallbackCategoryName,
  hideAttributeInputs = false,
  onPresetsLoaded,
}) => {
  const { t } = useI18n();
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeSchema, setActiveSchema] = useState<AttributeSchemaDef[]>([]);

  useEffect(() => {
    categoryApi.listFlat().then((cats) => {
      setCategories(cats || []);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedCategoryId) {
      if (fallbackCategoryName && categories.length > 0) {
        const matched = categories.find((c) => c.name === fallbackCategoryName || c.name_path === fallbackCategoryName);
        if (matched) {
          onCategoryChange(matched.id, matched.name_path);
        }
      }
      return;
    }

    const cat = categories.find((c) => c.id === selectedCategoryId);
    if (cat && cat.attributes_schema_json) {
      try {
        const schema = JSON.parse(cat.attributes_schema_json);
        const parsedSchema = Array.isArray(schema) ? schema : [];
        setActiveSchema(parsedSchema);
        if (onPresetsLoaded) onPresetsLoaded(parsedSchema);
      } catch {
        setActiveSchema([]);
        if (onPresetsLoaded) onPresetsLoaded([]);
      }
    } else {
      setActiveSchema([]);
      if (onPresetsLoaded) onPresetsLoaded([]);
    }
  }, [selectedCategoryId, categories, fallbackCategoryName, onPresetsLoaded]);

  const handleSelectCategory = (catId: string) => {
    const found = categories.find((c) => c.id === catId);
    if (found) {
      onCategoryChange(found.id, found.name_path);
    } else {
      onCategoryChange('', '');
    }
  };

  const handleAttributeChange = (key: string, val: any) => {
    onCustomAttributesChange({
      ...customAttributes,
      [key]: val,
    });
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-[11px] font-medium text-slate-300 mb-1">
          {t('catalog.tableCategory')} *
        </label>
        <ComboBox
          value={selectedCategoryId || ''}
          onChange={(val) => handleSelectCategory(val)}
          placeholder={t('common.selectOption')}
          options={[
            { value: '', label: t('common.selectOption') },
            ...categories.map((c) => ({ value: c.id, label: `${c.name_path} (${c.code})` })),
          ]}
          searchable={true}
        />
      </div>

      {!hideAttributeInputs && activeSchema.length > 0 && (
        <div className="p-3 bg-surface-elevated/50 rounded-xl border border-border space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-400">
            <Sliders className="w-3.5 h-3.5" />
            <span>{t('categories.attributeSchema')}</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {activeSchema.map((field) => (
              <div key={field.key}>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                  {field.label} {field.unit ? `(${field.unit})` : ''} {field.required ? '*' : ''}
                </label>
                {field.type === 'select' ? (
                  <ComboBox
                    value={customAttributes[field.key] || ''}
                    onChange={(val) => handleAttributeChange(field.key, val)}
                    placeholder={t('common.selectOption')}
                    options={[
                      { value: '', label: t('common.selectOption') },
                      ...(field.options || []).map((opt) => ({ value: opt, label: opt })),
                    ]}
                    size="sm"
                    searchable={true}
                  />
                ) : field.type === 'number' ? (
                  <input
                    type="number"
                    value={customAttributes[field.key] ?? ''}
                    onChange={(e) => handleAttributeChange(field.key, e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-emerald-500 font-mono"
                  />
                ) : field.type === 'boolean' ? (
                  <ComboBox
                    value={customAttributes[field.key] !== undefined ? String(customAttributes[field.key]) : ''}
                    onChange={(val) => handleAttributeChange(field.key, val === 'true')}
                    placeholder={t('common.selectOption')}
                    options={[
                      { value: '', label: t('common.selectOption') },
                      { value: 'true', label: t('common.yes') },
                      { value: 'false', label: t('common.no') },
                    ]}
                    size="sm"
                    searchable={false}
                  />
                ) : (
                  <input
                    type="text"
                    value={customAttributes[field.key] || ''}
                    onChange={(e) => handleAttributeChange(field.key, e.target.value)}
                    className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-emerald-500"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
