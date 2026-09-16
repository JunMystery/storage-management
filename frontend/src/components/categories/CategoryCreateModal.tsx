import React, { useState, useEffect } from 'react';
import { Category, CategoryTreeNode, CategoryClassification } from '../../types';
import { categoryApi } from '../../lib/categoryApi';
import { useI18n } from '../../i18n/useI18n';
import { Modal } from '../common/Modal';
import { ComboBox } from '../common/ComboBox';
import { FolderPlus, AlertCircle } from 'lucide-react';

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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={parentCategory ? t('categories.addSubcategory') : t('categories.addRootCategory')}
      icon={<FolderPlus className="w-4 h-4 text-emerald-400" />}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-3">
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
              <ComboBox
                value={parentId}
                onChange={(val) => setParentId(val)}
                options={[
                  { value: '', label: t('categories.noParent') },
                  ...allCategories.map((c) => ({ value: c.id, label: c.name_path })),
                ]}
                size="sm"
                searchable={true}
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">{t('categories.classification')}</label>
              <ComboBox
                value={classification}
                onChange={(val) => setClassification(val as CategoryClassification)}
                options={[
                  { value: 'equipment', label: t('categories.classificationEquipment') },
                  { value: 'consumable', label: t('categories.classificationConsumable') },
                  { value: 'spares', label: t('categories.classificationSpares') },
                  { value: 'tools', label: t('categories.classificationTools') },
                  { value: 'general', label: t('categories.classificationGeneral') },
                ]}
                size="sm"
                searchable={false}
              />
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
    </Modal>
  );
};
