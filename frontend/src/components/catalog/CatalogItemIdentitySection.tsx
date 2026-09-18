import React from 'react';
import { Package, Server } from 'lucide-react';
import { CategoryAttributeSection } from './CategoryAttributeSection';
import { useI18n } from '../../i18n/useI18n';

interface CatalogItemIdentitySectionProps {
  isSerialized: boolean;
  onToggleSerialized: (serialized: boolean) => void;
  sku: string;
  onSkuChange: (sku: string) => void;
  name: string;
  onNameChange: (name: string) => void;
  categoryId: string;
  onCategoryChange: (catId: string, catPath: string) => void;
  customAttributes: Record<string, any>;
  onCustomAttributesChange: (attrs: Record<string, any>) => void;
  onPresetsLoaded: (presets: any[]) => void;
}

export const CatalogItemIdentitySection: React.FC<CatalogItemIdentitySectionProps> = ({
  isSerialized,
  onToggleSerialized,
  sku,
  onSkuChange,
  name,
  onNameChange,
  categoryId,
  onCategoryChange,
  customAttributes,
  onCustomAttributesChange,
  onPresetsLoaded,
}) => {
  const { t } = useI18n();

  return (
    <div className="space-y-4">
      {/* Item Type Segmented Selector */}
      <div className="flex bg-surface-elevated p-1 rounded-xl border border-border text-xs">
        <button
          type="button"
          onClick={() => onToggleSerialized(false)}
          className={`flex-1 flex items-center justify-center space-x-2 py-1.5 rounded-lg font-medium transition-all ${
            !isSerialized ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>{t('modules.inventory.consumablePart')}</span>
        </button>
        <button
          type="button"
          onClick={() => onToggleSerialized(true)}
          className={`flex-1 flex items-center justify-center space-x-2 py-1.5 rounded-lg font-medium transition-all ${
            isSerialized ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Server className="w-3.5 h-3.5" />
          <span>{t('modules.inventory.hardwareAssetModel')}</span>
        </button>
      </div>

      {/* Common Identity Fields */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-300 mb-1">
              {t('modules.inventory.sku')} *
            </label>
            <input
              type="text"
              required
              value={sku}
              onChange={(e) => onSkuChange(e.target.value)}
              placeholder={isSerialized ? t('catalog.skuPlaceholderHardware') : t('catalog.skuPlaceholderConsumable')}
              className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-300 mb-1">
              {t('modules.inventory.itemName')} *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder={isSerialized ? t('catalog.namePlaceholderHardware') : t('catalog.namePlaceholderConsumable')}
              className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <CategoryAttributeSection
          selectedCategoryId={categoryId}
          onCategoryChange={onCategoryChange}
          customAttributes={customAttributes}
          onCustomAttributesChange={onCustomAttributesChange}
          hideAttributeInputs={isSerialized}
          onPresetsLoaded={onPresetsLoaded}
        />
      </div>
    </div>
  );
};
