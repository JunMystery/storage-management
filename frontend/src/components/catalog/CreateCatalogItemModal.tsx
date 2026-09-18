import React, { useState, useEffect } from 'react';
import { AlertCircle, Package, Server, Info } from 'lucide-react';
import { request } from '../../lib/api';
import { Modal } from '../common/Modal';
import { CatalogItemIdentitySection } from './CatalogItemIdentitySection';
import { useI18n } from '../../i18n/useI18n';
import { HardwareModelSpecSection } from './HardwareModelSpecSection';
import { ConsumableSpecSection } from './ConsumableSpecSection';

export interface CreateCatalogItemModalProps {
  isOpen: boolean;
  initialType?: 'consumable' | 'asset_model';
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateCatalogItemModal: React.FC<CreateCatalogItemModalProps> = ({
  isOpen,
  initialType = 'consumable',
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const [isSerialized, setIsSerialized] = useState<boolean>(initialType === 'asset_model');

  // Common Fields
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [category, setCategory] = useState('');
  const [customAttributes, setCustomAttributes] = useState<Record<string, any>>({});

  // Consumable specific
  const [unitOfMeasure, setUnitOfMeasure] = useState('pcs');
  const [minStockAlert, setMinStockAlert] = useState(10);
  const [maxStockLevel, setMaxStockLevel] = useState(100);

  // Asset model specific
  const [manufacturer, setManufacturer] = useState('');
  const [modelName, setModelName] = useState('');
  const [deviceType, setDeviceType] = useState('server');
  const [formFactorU, setFormFactorU] = useState<number>(1);
  const [powerWatts, setPowerWatts] = useState<number>(500);
  const [isFullDepth, setIsFullDepth] = useState<boolean>(true);
  const [specsTemplate, setSpecsTemplate] = useState('');
  const [categoryPresets, setCategoryPresets] = useState<any[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const isAsset = initialType === 'asset_model';
      setIsSerialized(isAsset);
      setCategoryId('');
      setCategory('');
      setCustomAttributes({});
      setIsFullDepth(true);
      setSpecsTemplate('');
      setCategoryPresets([]);
      setError(null);
    }
  }, [isOpen, initialType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sku.trim() || !name.trim()) {
      setError(t('common.required'));
      return;
    }

    if (isSerialized && (!manufacturer.trim() || !modelName.trim())) {
      setError(t('common.required'));
      return;
    }

    const payload: any = {
      sku: sku.trim(),
      name: name.trim(),
      category: category || (isSerialized ? 'Servers' : 'General'),
      category_id: categoryId || undefined,
      custom_attributes_json: Object.keys(customAttributes).length > 0 ? JSON.stringify(customAttributes) : undefined,
      is_serialized: isSerialized,
      unit_of_measure: isSerialized ? 'pcs' : unitOfMeasure,
      min_stock_alert: isSerialized ? 0 : minStockAlert,
      max_stock_level: isSerialized ? 0 : maxStockLevel,
      manufacturer: isSerialized ? manufacturer.trim() : undefined,
      model_name: isSerialized ? modelName.trim() : undefined,
      device_type: isSerialized ? deviceType : undefined,
      form_factor_u: isSerialized ? formFactorU : undefined,
      power_watts: isSerialized ? powerWatts : undefined,
      is_full_depth: isSerialized ? isFullDepth : undefined,
      specs_template: isSerialized && specsTemplate.trim() ? specsTemplate.trim() : undefined,
    };

    setIsSubmitting(true);
    setError(null);
    try {
      await request('/api/v1/items', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to declare catalog item');
    } finally {
      setIsSubmitting(false);
    }
  };

  const footerContent = (
    <div className="flex justify-end space-x-3">
      <button
        type="button"
        onClick={onClose}
        disabled={isSubmitting}
        className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-surface-elevated transition-colors"
      >
        {t('common.cancel')}
      </button>
      <button
        type="button"
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors disabled:opacity-50"
      >
        {isSubmitting ? t('common.loading') : t('common.save')}
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isSerialized ? t('modules.inventory.hardwareAssetModel') : t('modules.inventory.createSkuTitle')}
      subtitle={t('modules.inventory.createSkuSubtitle')}
      icon={isSerialized ? <Server className="w-5 h-5 text-sky-400" /> : <Package className="w-5 h-5 text-emerald-400" />}
      footer={footerContent}
      maxWidth="80vw"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center space-x-2 text-rose-400 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Master Catalog Zero-Stock Informational Banner */}
        <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-start space-x-2.5 text-sky-300 text-xs">
          <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-sky-400" />
          <div className="space-y-0.5">
            <span className="font-semibold text-sky-200">
              {t('modules.inventory.catalogItemType')}: {isSerialized ? t('modules.inventory.hardwareAssetModel') : t('modules.inventory.consumablePart')}
            </span>
            <p className="text-[11px] text-sky-300/80 leading-relaxed">
              {t('modules.inventory.masterCatalogBanner')}
            </p>
          </div>
        </div>

        <CatalogItemIdentitySection
          isSerialized={isSerialized}
          onToggleSerialized={(val) => {
            setIsSerialized(val);
            setCategory(val ? 'Servers' : 'Transceivers');
          }}
          sku={sku}
          onSkuChange={setSku}
          name={name}
          onNameChange={setName}
          categoryId={categoryId}
          onCategoryChange={(catId, catPath) => {
            setCategoryId(catId);
            setCategory(catPath);
          }}
          customAttributes={customAttributes}
          onCustomAttributesChange={setCustomAttributes}
          onPresetsLoaded={setCategoryPresets}
        />

        {/* Dynamic Type-Specific Fields */}
        {isSerialized ? (
          <HardwareModelSpecSection
            manufacturer={manufacturer}
            setManufacturer={setManufacturer}
            modelName={modelName}
            setModelName={setModelName}
            deviceType={deviceType}
            setDeviceType={setDeviceType}
            formFactorU={formFactorU}
            setFormFactorU={setFormFactorU}
            powerWatts={powerWatts}
            setPowerWatts={setPowerWatts}
            isFullDepth={isFullDepth}
            setIsFullDepth={setIsFullDepth}
            specsTemplate={specsTemplate}
            setSpecsTemplate={setSpecsTemplate}
            presetFields={categoryPresets}
          />
        ) : (
          <ConsumableSpecSection
            unitOfMeasure={unitOfMeasure}
            setUnitOfMeasure={setUnitOfMeasure}
            minStockAlert={minStockAlert}
            setMinStockAlert={setMinStockAlert}
            maxStockLevel={maxStockLevel}
            setMaxStockLevel={setMaxStockLevel}
          />
        )}
      </form>
    </Modal>
  );
};
