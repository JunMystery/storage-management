import React, { useState, useEffect } from 'react';
import { Lock, Info, Server, Package } from 'lucide-react';
import { Item } from '../../types';
import { request } from '../../lib/api';
import { Modal } from '../common/Modal';
import { CategoryAttributeSection } from './CategoryAttributeSection';
import { useI18n } from '../../i18n/useI18n';
import { HardwareModelSpecSection } from './HardwareModelSpecSection';
import { ConsumableSpecSection } from './ConsumableSpecSection';

export interface EditCatalogItemModalProps {
  isOpen: boolean;
  item: Item | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const EditCatalogItemModal: React.FC<EditCatalogItemModalProps> = ({
  isOpen,
  item,
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();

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
    if (item && isOpen) {
      setName(item.name || '');
      setCategoryId(item.category_id || '');
      setCategory(item.category_path || item.category || '');
      try {
        setCustomAttributes(item.custom_attributes_json ? JSON.parse(item.custom_attributes_json) : {});
      } catch {
        setCustomAttributes({});
      }
      setUnitOfMeasure(item.unit_of_measure || 'pcs');
      setMinStockAlert(item.min_stock_alert || 0);
      setMaxStockLevel(item.max_stock_level || 0);

      setManufacturer(item.manufacturer || '');
      setModelName(item.model_name || '');
      setDeviceType(item.device_type || 'server');
      setFormFactorU(item.form_factor_u || 1);
      setPowerWatts(item.power_watts || 0);
      setIsFullDepth(item.is_full_depth ?? true);
      setSpecsTemplate(item.specs_template || '');
      setError(null);
    }
  }, [item, isOpen]);

  if (!item) return null;

  const isSerialized = item.is_serialized;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t('common.required'));
      return;
    }
    if (isSerialized && (!manufacturer.trim() || !modelName.trim())) {
      setError(t('common.required'));
      return;
    }

    const payload = {
      name: name.trim(),
      category: category || undefined,
      category_id: categoryId || undefined,
      custom_attributes_json: Object.keys(customAttributes).length > 0 ? JSON.stringify(customAttributes) : undefined,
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
      await request(`/api/v1/items/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to update catalog item');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('catalog.editTitle')} maxWidth="80vw">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Immutability & Audit Info Notice */}
        <div className="bg-surface-elevated/80 border border-border p-3 rounded-xl flex items-start space-x-2.5">
          <Info className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
          <p className="text-[11px] text-slate-300 leading-relaxed">
            {t('catalog.immutableSkuNotice')}
          </p>
        </div>

        {/* Read-Only Identity Row */}
        <div className="grid grid-cols-2 gap-3 bg-surface-elevated/40 p-2.5 rounded-xl border border-border">
          <div>
            <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider mb-1">
              {t('catalog.tableSku')}
            </span>
            <div className="flex items-center space-x-1.5 font-mono text-xs font-bold text-emerald-400">
              <Lock className="w-3.5 h-3.5 text-slate-500" />
              <span>{item.sku}</span>
            </div>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider mb-1">
              {t('catalog.tableType')}
            </span>
            <div className="flex items-center space-x-1.5 text-xs font-semibold">
              {isSerialized ? (
                <span className="inline-flex items-center gap-1 text-indigo-400 font-bold">
                  <Server className="w-3.5 h-3.5" />
                  {t('catalog.typeModel')}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-400 font-bold">
                  <Package className="w-3.5 h-3.5" />
                  {t('catalog.typePart')}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Name and Category */}
        <div className="space-y-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-300 mb-1">
              {t('catalog.tableName')} *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isSerialized ? t('catalog.namePlaceholderHardware') : t('catalog.namePlaceholderConsumable')}
              className="w-full bg-surface border border-border rounded-xl px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <CategoryAttributeSection
            selectedCategoryId={categoryId}
            onCategoryChange={(catId, catPath) => {
              setCategoryId(catId);
              setCategory(catPath);
            }}
            customAttributes={customAttributes}
            onCustomAttributesChange={setCustomAttributes}
            fallbackCategoryName={item.category}
            hideAttributeInputs={isSerialized}
            onPresetsLoaded={setCategoryPresets}
          />
        </div>

        {/* Dynamic Context Fields */}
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

        {error && (
          <div className="text-rose-400 text-xs bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-xl">
            {error}
          </div>
        )}

        {/* Modal Actions */}
        <div className="flex justify-end space-x-2 pt-2 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl border border-border text-xs text-slate-300 hover:bg-surface-elevated transition"
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow transition disabled:opacity-50"
          >
            {isSubmitting ? t('common.saving') : t('common.save')}
          </button>
        </div>
      </form>
    </Modal>
  );
};
