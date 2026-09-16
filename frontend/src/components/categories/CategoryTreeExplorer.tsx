import React, { useState } from 'react';
import { CategoryTreeNode } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { useTreeExpansion } from '../../utils/treeExpansion';
import { ChevronRight, ChevronDown, ChevronsDown, ChevronsUp, Folder, Plus, Search, Layers } from 'lucide-react';

interface CategoryTreeExplorerProps {
  tree: CategoryTreeNode[];
  selectedId: string | null;
  onSelect: (node: CategoryTreeNode) => void;
  onAddSubcategory?: (parentNode: CategoryTreeNode) => void;
  canEdit: boolean;
}

export const CategoryTreeExplorer: React.FC<CategoryTreeExplorerProps> = ({
  tree,
  selectedId,
  onSelect,
  onAddSubcategory,
  canEdit,
}) => {
  const { t } = useI18n();
  const {
    toggleExpand,
    expandAll,
    collapseAll,
    isExpanded: checkExpanded,
  } = useTreeExpansion(tree);
  const [searchTerm, setSearchTerm] = useState('');

  const matchesSearch = (node: CategoryTreeNode): boolean => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    if (node.name.toLowerCase().includes(term) || node.code.toLowerCase().includes(term)) {
      return true;
    }
    return node.children?.some((child) => matchesSearch(child)) || false;
  };

  const renderNode = (node: CategoryTreeNode, level: number = 0) => {
    if (!matchesSearch(node)) return null;

    const hasChildren = Boolean(node.children && node.children.length > 0);
    const isExpanded = checkExpanded(node.id) || Boolean(searchTerm.trim());
    const isSelected = selectedId === node.id;

    return (
      <div key={node.id} className="select-none">
        <div
          onClick={() => onSelect(node)}
          style={{ paddingLeft: `${Math.max(level * 16 + 8, 8)}px` }}
          className={`flex items-center justify-between py-1.5 pr-2 rounded-lg cursor-pointer transition-colors text-xs group ${
            isSelected
              ? 'bg-emerald-500/15 text-emerald-400 font-semibold border border-emerald-500/30'
              : 'hover:bg-surface-elevated text-slate-300'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {hasChildren ? (
              <button
                type="button"
                onClick={(e) => toggleExpand(node.id, e)}
                className="p-0.5 hover:bg-slate-700/50 rounded text-slate-400 hover:text-white"
              >
                {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            ) : (
              <span className="w-3.5" />
            )}
            <Folder className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-emerald-400' : 'text-slate-400'}`} />
            <span className="truncate">{node.name}</span>
            <span className="text-[10px] font-mono text-slate-500 bg-surface px-1.5 py-0.2 rounded border border-border">
              {node.code}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 opacity-80 group-hover:opacity-100">
            {typeof node.item_count === 'number' && (
              <span className="text-[10px] bg-slate-800/60 text-slate-400 px-1.5 py-0.5 rounded-full border border-slate-700/50">
                {node.item_count}
              </span>
            )}
            {canEdit && onAddSubcategory && (
              <button
                type="button"
                title={t('categories.addSubcategory')}
                onClick={(e) => {
                  e.stopPropagation();
                  onAddSubcategory(node);
                }}
                className="p-1 hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-400 rounded transition-colors"
              >
                <Plus className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div className="border-l border-slate-700/40 ml-4 my-0.5">
            {node.children!.map((child) => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
      <div className="p-2.5 border-b border-border bg-surface-elevated/40 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('categories.treeView')}</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">
            {tree.length} {t('categories.classificationGeneral').toLowerCase()}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={t('categories.searchCategories')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-2.5 py-1 text-xs bg-surface border border-border rounded-lg text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500/60"
            />
          </div>
          <button
            type="button"
            onClick={expandAll}
            title={t('categories.expandAll')}
            className="p-1.5 bg-surface-elevated hover:bg-slate-700 text-slate-300 border border-border rounded-lg transition shrink-0"
          >
            <ChevronsDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={collapseAll}
            title={t('categories.collapseAll')}
            className="p-1.5 bg-surface-elevated hover:bg-slate-700 text-slate-300 border border-border rounded-lg transition shrink-0"
          >
            <ChevronsUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div className="p-2 overflow-y-auto flex-1 space-y-0.5">
        {tree.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            {t('common.na')}
          </div>
        ) : (
          tree.map((rootNode) => renderNode(rootNode))
        )}
      </div>
    </div>
  );
};
