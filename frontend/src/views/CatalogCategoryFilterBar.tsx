import React from 'react';
import { Category } from '../types';
import { useI18n } from '../i18n/useI18n';

interface CatalogCategoryFilterBarProps {
  categories: Category[];
  selectedCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
}

export const CatalogCategoryFilterBar: React.FC<CatalogCategoryFilterBarProps> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
}) => {
  const { t } = useI18n();

  if (categories.length === 0) return null;

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
      <button
        onClick={() => onSelectCategory('all')}
        className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
          selectedCategoryId === 'all'
            ? 'bg-emerald-500 text-white shadow-sm'
            : 'bg-surface-elevated text-slate-300 hover:text-white border border-border'
        }`}
      >
        {t('catalog.allCategories')}
      </button>
      {categories
        .filter((c) => c.level_depth <= 2)
        .map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelectCategory(cat.id === selectedCategoryId ? 'all' : cat.id)}
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              selectedCategoryId === cat.id
                ? 'bg-emerald-500 text-white shadow-sm font-semibold'
                : 'bg-surface-elevated text-slate-300 hover:text-white border border-border'
            }`}
          >
            <span>{cat.name_path}</span>
            {typeof cat.item_count === 'number' && (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedCategoryId === cat.id
                    ? 'bg-emerald-700 text-white'
                    : 'bg-surface text-slate-400'
                }`}
              >
                {cat.item_count}
              </span>
            )}
          </button>
        ))}
    </div>
  );
};
