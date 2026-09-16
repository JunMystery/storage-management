import React, { useState, useEffect, useCallback } from 'react';
import { Category, CategoryTreeNode, UpdateCategoryRequest } from '../types';
import { categoryApi } from '../lib/categoryApi';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/useI18n';
import { CategoryTreeExplorer } from '../components/categories/CategoryTreeExplorer';
import { CategoryDetailPanel } from '../components/categories/CategoryDetailPanel';
import { CategoryCreateModal } from '../components/categories/CategoryCreateModal';
import { Plus, RefreshCw, Network, ShieldAlert } from 'lucide-react';

export const CategoriesView: React.FC = () => {
  const { user } = useAuth();
  const { t } = useI18n();
  const [tree, setTree] = useState<CategoryTreeNode[]>([]);
  const [flatCategories, setFlatCategories] = useState<Category[]>([]);
  const [selectedNode, setSelectedNode] = useState<CategoryTreeNode | null>(null);
  const [modalParent, setModalParent] = useState<CategoryTreeNode | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const canEdit = user?.role === 'admin' || user?.role === 'manager';

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [treeData, flatData] = await Promise.all([
        categoryApi.listTree(),
        categoryApi.listFlat(),
      ]);
      setTree(treeData || []);
      setFlatCategories(flatData || []);

      if (selectedNode) {
        const found = (flatData || []).find((c) => c.id === selectedNode.id);
        if (found) setSelectedNode(found as CategoryTreeNode);
      }
    } catch (err) {
      console.error('Failed to load categories', err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedNode]);

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveCategory = async (id: string, req: UpdateCategoryRequest) => {
    await categoryApi.update(id, req);
    await loadData();
  };

  const handleDeleteCategory = async (id: string) => {
    await categoryApi.delete(id);
    setSelectedNode(null);
    await loadData();
  };

  const handleOpenAddRoot = () => {
    setModalParent(null);
    setIsModalOpen(true);
  };

  const handleOpenAddChild = (parent: CategoryTreeNode) => {
    setModalParent(parent);
    setIsModalOpen(true);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] p-4 space-y-4">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface p-3.5 rounded-xl border border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-foreground leading-none">{t('categories.title')}</h1>
            <p className="text-[11px] text-slate-400 mt-1">{t('categories.subtitle')}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!canEdit && (
            <div className="flex items-center gap-1 text-[11px] text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{t('categories.permissionDenied')}</span>
            </div>
          )}
          <button
            onClick={loadData}
            title={t('common.refresh')}
            className="p-1.5 text-slate-400 hover:text-white bg-surface-elevated rounded-lg border border-border"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          {canEdit && (
            <button
              onClick={handleOpenAddRoot}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('categories.addRootCategory')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Taxonomy Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-1 min-h-0">
        <div className="md:col-span-5 lg:col-span-4 h-full min-h-[300px]">
          <CategoryTreeExplorer
            tree={tree}
            selectedId={selectedNode ? selectedNode.id : null}
            onSelect={setSelectedNode}
            onAddSubcategory={handleOpenAddChild}
            canEdit={canEdit}
          />
        </div>
        <div className="md:col-span-7 lg:col-span-8 h-full min-h-[300px]">
          <CategoryDetailPanel
            category={selectedNode}
            allCategories={flatCategories}
            canEdit={canEdit}
            onSave={handleSaveCategory}
            onDelete={handleDeleteCategory}
          />
        </div>
      </div>

      <CategoryCreateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        parentCategory={modalParent}
        allCategories={flatCategories}
        onSuccess={loadData}
      />
    </div>
  );
};
