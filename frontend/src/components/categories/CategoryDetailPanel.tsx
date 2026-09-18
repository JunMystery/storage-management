import React, { useState, useEffect } from 'react';
import { Category, CategoryTreeNode, CategoryClassification, AttributeSchemaDef, UpdateCategoryRequest } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { dialog } from '../../context/DialogContext';
import { ComboBox } from '../common/ComboBox';
import { Save, Trash2, Tag, AlertCircle } from 'lucide-react';
import { CategoryAttributeSchemaSection } from './CategoryAttributeSchemaSection';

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
        <CategoryAttributeSchemaSection
          attributes={attributes}
          canEdit={canEdit}
          onAddAttribute={handleAddAttribute}
          onUpdateAttribute={handleUpdateAttribute}
          onRemoveAttribute={handleRemoveAttribute}
        />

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
