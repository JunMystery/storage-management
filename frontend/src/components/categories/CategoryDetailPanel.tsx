import React, { useState, useEffect } from 'react';
import { Category, CategoryTreeNode, CategoryClassification, AttributeSchemaDef, UpdateCategoryRequest } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { dialog } from '../../context/DialogContext';
import { ComboBox } from '../common/ComboBox';
import { Save, Trash2, Plus, X, Tag, Sliders, AlertCircle } from 'lucide-react';

interface CategoryDetailPanelProps {
  category: CategoryTreeNode | null;
  allCategories: Category[];
  canEdit: boolean;
  onSave: (id: string, req: UpdateCategoryRequest) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export const CategoryDetailPanel: React.FC<CategoryDetailPanelProps> = ({
  category,
  allCategories,
  canEdit,
  onSave,
  onDelete,
}) => {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [parentId, setParentId] = useState<string>('');
  const [classification, setClassification] = useState<CategoryClassification>('general');
  const [sortOrder, setSortOrder] = useState<number>(0);
  const [attributes, setAttributes] = useState<AttributeSchemaDef[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!category) return;
    setName(category.name);
    setCode(category.code);
    setParentId(category.parent_id || '');
    setClassification(category.classification || 'general');
    setSortOrder(category.sort_order || 0);
    setStatusMsg(null);

    try {
      if (category.attributes_schema_json) {
        setAttributes(JSON.parse(category.attributes_schema_json));
      } else {
        setAttributes([]);
      }
    } catch {
      setAttributes([]);
    }
  }, [category]);

  if (!category) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-surface border border-border rounded-xl">
        <Tag className="w-10 h-10 text-slate-600 mb-3" />
        <h4 className="text-sm font-semibold text-slate-300">{t('categories.categoryDetails')}</h4>
        <p className="text-xs text-slate-500 mt-1 max-w-sm">
          {t('categories.searchCategories')}
        </p>
      </div>
    );
  }

  const handleAddAttribute = () => {
    setAttributes((prev) => [
      ...prev,
      { key: `prop_${prev.length + 1}`, label: `Property ${prev.length + 1}`, type: 'string' },
    ]);
  };

  const handleUpdateAttribute = (index: number, field: keyof AttributeSchemaDef, value: any) => {
    setAttributes((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleRemoveAttribute = (index: number) => {
    setAttributes((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setIsSaving(true);
    setStatusMsg(null);
    try {
      await onSave(category.id, {
        name,
        code,
        parent_id: parentId || undefined,
        classification,
        sort_order: Number(sortOrder),
        attributes_schema_json: JSON.stringify(attributes),
      });
      setStatusMsg({ type: 'success', text: t('categories.categorySaved') });
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err?.message || t('common.error') });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!canEdit) return;
    const ok = await dialog.confirm(t('categories.deleteConfirm'), 'danger');
    if (!ok) return;
    setIsDeleting(true);
    setStatusMsg(null);
    try {
      await onDelete(category.id);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err?.message || t('common.error') });
    } finally {
      setIsDeleting(false);
    }
  };

  const availableParents = allCategories.filter((c) => c.id !== category.id && !c.id_path.startsWith(category.id_path + '/'));

  return (
    <div className="flex flex-col h-full bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
      <div className="p-3 border-b border-border bg-surface-elevated/40 flex items-center justify-between">
        <div>
          <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-emerald-400" />
            <span>{category.name}</span>
          </h3>
          <span className="text-[10px] text-slate-400 font-mono">{category.name_path}</span>
        </div>
        <div className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">
          {category.item_count || 0} {t('categories.itemCount')}
        </div>
      </div>

      <form onSubmit={handleSave} className="p-3 overflow-y-auto flex-1 space-y-3">
        {statusMsg && (
          <div className={`p-2 rounded-lg text-xs flex items-center gap-2 ${
            statusMsg.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
          }`}>
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{statusMsg.text}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">{t('categories.categoryName')}</label>
            <input
              type="text"
              disabled={!canEdit}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-2.5 py-1 text-xs bg-surface-elevated border border-border rounded-lg text-foreground focus:outline-none focus:border-emerald-500/60"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">{t('categories.categoryCode')}</label>
            <input
              type="text"
              disabled={!canEdit}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full px-2.5 py-1 text-xs bg-surface-elevated border border-border rounded-lg text-foreground font-mono focus:outline-none focus:border-emerald-500/60"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">{t('categories.parentCategory')}</label>
            <ComboBox
              disabled={!canEdit}
              value={parentId}
              onChange={(val) => setParentId(val)}
              options={[{ value: '', label: t('categories.noParent') }, ...availableParents.map((p) => ({ value: p.id, label: p.name_path }))]}
              size="sm"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">{t('categories.classification')}</label>
            <ComboBox
              disabled={!canEdit}
              value={classification}
              onChange={(val) => setClassification(val as CategoryClassification)}
              options={[
                { value: 'equipment', label: t('categories.classificationEquipment') }, { value: 'consumable', label: t('categories.classificationConsumable') },
                { value: 'spares', label: t('categories.classificationSpares') }, { value: 'tools', label: t('categories.classificationTools') }, { value: 'general', label: t('categories.classificationGeneral') },
              ]}
              size="sm"
              searchable={false}
            />
          </div>
        </div>

        {/* Dynamic Attributes Schema Section */}
        <div className="pt-2 border-t border-border space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Sliders className="w-3.5 h-3.5 text-teal-400" />
              <span>{t('categories.attributeSchema')}</span>
            </div>
            {canEdit && (
              <button
                type="button"
                onClick={handleAddAttribute}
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
                  onChange={(e) => handleUpdateAttribute(idx, 'key', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                  className="w-24 px-1.5 py-0.5 text-[11px] bg-surface border border-border rounded font-mono text-foreground"
                />
                <input
                  type="text"
                  placeholder={t('categories.attrLabel')}
                  disabled={!canEdit}
                  value={attr.label}
                  onChange={(e) => handleUpdateAttribute(idx, 'label', e.target.value)}
                  className="flex-1 px-1.5 py-0.5 text-[11px] bg-surface border border-border rounded text-foreground"
                />
                <ComboBox
                  disabled={!canEdit}
                  value={attr.type}
                  onChange={(val) => handleUpdateAttribute(idx, 'type', val)}
                  options={[
                    { value: 'string', label: t('categories.attrTypeString') }, { value: 'number', label: t('categories.attrTypeNumber') },
                    { value: 'boolean', label: t('categories.attrTypeBoolean') }, { value: 'select', label: t('categories.attrTypeSelect') },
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
                  onChange={(e) => handleUpdateAttribute(idx, 'unit', e.target.value)}
                  className="w-16 px-1.5 py-0.5 text-[11px] bg-surface border border-border rounded text-foreground"
                />
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => handleRemoveAttribute(idx)}
                    className="p-1 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        {canEdit && (
          <div className="pt-3 border-t border-border flex items-center justify-between">
            <button
              type="button"
              disabled={isDeleting || (category.item_count ? category.item_count > 0 : false)}
              onClick={handleDelete}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-500/15 border border-rose-500/30 rounded-lg disabled:opacity-40 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isDeleting ? t('common.loading') : t('categories.deleteCategory')}</span>
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 shadow-sm disabled:opacity-50 transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? t('common.saving') : t('categories.saveCategory')}</span>
            </button>
          </div>
        )}
      </form>
    </div>
  );
};
