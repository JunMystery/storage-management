import React, { useState, useEffect } from 'react';
import { Category, CategoryTreeNode, CategoryClassification } from '../../types';
import { categoryApi } from '../../lib/categoryApi';
import { useI18n } from '../../i18n/useI18n';
import { X, FolderPlus, AlertCircle } from 'lucide-react';

interface CategoryCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  parentCategory: CategoryTreeNode | null;
  allCategories: Category[];
  onSuccess: () => void;
}

export const CategoryCreateModal: React.FC<CategoryCreateModalProps> = ({
  isOpen,
  onClose,
  parentCategory,
  allCategories,
  onSuccess,
}) => {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [parentId, setParentId] = useState<string>('');
  const [classification, setClassification] = useState<CategoryClassification>('general');
  const [sortOrder, setSortOrder] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setCode('');
      setParentId(parentCategory ? parentCategory.id : '');
      setClassification(parentCategory ? parentCategory.classification : 'general');
      setSortOrder(0);
      setErrorMsg(null);
    }
  }, [isOpen, parentCategory]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) {
      setErrorMsg(t('common.error'));
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await categoryApi.create({
        name: name.trim(),
        code: code.trim().toUpperCase(),
        parent_id: parentId || undefined,
        classification,
        sort_order: Number(sortOrder),
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || t('common.error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-surface border border-border rounded-xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
        <div className="p-3 border-b border-border bg-surface-elevated/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold text-foreground">
              {parentCategory ? t('categories.addSubcategory') : t('categories.addRootCategory')}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          {errorMsg && (
            <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">{t('categories.categoryName')} *</label>
            <input
              type="text"
              required
              placeholder="e.g. Network Switches"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-surface-elevated border border-border rounded-lg text-foreground focus:outline-none focus:border-emerald-500/60"
            />
          </div>

          <div>
            <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">{t('categories.categoryCode')} *</label>
            <input
              type="text"
              required
              placeholder="e.g. NET-SW"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full px-2.5 py-1.5 text-xs bg-surface-elevated border border-border rounded-lg text-foreground font-mono focus:outline-none focus:border-emerald-500/60"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">{t('categories.parentCategory')}</label>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="w-full px-2 py-1.5 text-xs bg-surface-elevated border border-border rounded-lg text-foreground focus:outline-none focus:border-emerald-500/60"
              >
                <option value="">{t('categories.noParent')}</option>
                {allCategories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name_path}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">{t('categories.classification')}</label>
              <select
                value={classification}
                onChange={(e) => setClassification(e.target.value as CategoryClassification)}
                className="w-full px-2 py-1.5 text-xs bg-surface-elevated border border-border rounded-lg text-foreground focus:outline-none focus:border-emerald-500/60"
              >
                <option value="equipment">{t('categories.classificationEquipment')}</option>
                <option value="consumable">{t('categories.classificationConsumable')}</option>
                <option value="spares">{t('categories.classificationSpares')}</option>
                <option value="tools">{t('categories.classificationTools')}</option>
                <option value="general">{t('categories.classificationGeneral')}</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-border flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs text-slate-400 hover:text-white rounded-lg hover:bg-surface-elevated"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-1.5 text-xs font-semibold bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50"
            >
              {isSubmitting ? t('common.saving') : t('common.create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
