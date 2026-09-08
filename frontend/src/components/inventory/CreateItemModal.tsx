import React, { useState, useEffect } from 'react';
import { AlertCircle, Package, Layers } from 'lucide-react';
import { request } from '../../lib/api';
import { categoryApi } from '../../lib/categoryApi';
import { Category } from '../../types';
import { Modal } from '../common/Modal';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';

interface CreateItemModalProps {
  isOpen: boolean;
  categoriesList?: Category[];
  onClose: () => void;
  onSuccess: () => void;
}

const CATEGORY_OPTIONS: ComboBoxOption[] = [
  { value: 'Transceivers', label: 'Transceivers & SFPs' },
  { value: 'Fiber Optics', label: 'Fiber Optics (LC/SC/MPO)' },
  { value: 'Copper Cables', label: 'Copper Cables (Cat6A/Bulk/DAC)' },
  { value: 'Storage Drives', label: 'Storage Drives & Spares' },
  { value: 'Hardware Mounting', label: 'Mounting & Screws' },
  { value: 'Power & PDU', label: 'Power & C13/C14' },
  { value: 'Consumables', label: 'General Consumables & Velcro' },
];

const UOM_OPTIONS: ComboBoxOption[] = [
  { value: 'pcs', label: 'pcs (Discrete Units)' },
  { value: 'm', label: 'm (Meters - Continuous)' },
  { value: 'ft', label: 'ft (Feet - Continuous)' },
  { value: 'roll', label: 'roll (Rolls / Tape)' },
  { value: 'box', label: 'box (Boxes)' },
  { value: 'pack', label: 'pack (Packs / Bundles)' },
  { value: 'g', label: 'g (Grams)' },
  { value: 'kg', label: 'kg (Kilograms)' },
  { value: 'ml', label: 'ml (Milliliters)' },
  { value: 'L', label: 'L (Liters)' },
];

const PACKAGE_UNIT_OPTIONS: ComboBoxOption[] = [
  { value: 'none', label: 'None (Direct Unit Tracking)' },
  { value: 'spool', label: 'spool (Spools / Reels)' },
  { value: 'box', label: 'box (Pull Boxes)' },
  { value: 'roll', label: 'roll (Tape / Velcro Rolls)' },
  { value: 'reel', label: 'reel (Drum / Drum Reels)' },
];

export const CreateItemModal: React.FC<CreateItemModalProps> = ({ isOpen, categoriesList, onClose, onSuccess }) => {
  const { t } = useI18n();
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [categories, setCategories] = useState<Category[]>(categoriesList || []);
  const [categoryId, setCategoryId] = useState('');
  const [category, setCategory] = useState('Transceivers');
  const [unitOfMeasure, setUnitOfMeasure] = useState('pcs');
  const [packageUnit, setPackageUnit] = useState('none');
  const [packageSize, setPackageSize] = useState<number>(305);
  const [minStockAlert, setMinStockAlert] = useState(10);
  const [maxStockLevel, setMaxStockLevel] = useState(100);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (categoriesList && categoriesList.length > 0) {
      setCategories(categoriesList);
      if (!categoryId) {
        setCategoryId(categoriesList[0].id);
        setCategory(categoriesList[0].name);
      }
    } else {
      categoryApi
        .listFlat()
        .then((cats) => {
          setCategories(cats || []);
          if (cats && cats.length > 0 && !categoryId) {
            setCategoryId(cats[0].id);
            setCategory(cats[0].name);
          }
        })
        .catch(() => {});
    }
  }, [categoriesList]);

  const categoryOptions: ComboBoxOption[] =
    categories.length > 0
      ? categories
          .filter((c) => c.classification === 'consumable' || c.classification === 'spares' || c.classification === 'general' || !c.classification)
          .map((c) => ({
            value: c.id,
            label: c.name,
            sublabel: c.name_path,
          }))
      : CATEGORY_OPTIONS;

  const handleCategoryChange = (val: string) => {
    const selected = categories.find((c) => c.id === val);
    if (selected) {
      setCategoryId(selected.id);
      setCategory(selected.name);
    } else {
      setCategoryId('');
      setCategory(val);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sku.trim() || !name.trim()) {
      setError('SKU and Item Name are required.');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await request('/api/v1/items', {
        method: 'POST',
        body: JSON.stringify({
          sku: sku.trim(),
          name: name.trim(),
          category,
          category_id: categoryId || undefined,
          unit_of_measure: unitOfMeasure,
          package_unit: packageUnit !== 'none' ? packageUnit : undefined,
          package_size: packageUnit !== 'none' ? Number(packageSize) : 0,
          min_stock_alert: Number(minStockAlert),
          max_stock_level: Number(maxStockLevel),
        }),
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to create item SKU');
    } finally {
      setIsSubmitting(false);
    }
  };

  const footerContent = (
    <div className="flex justify-end space-x-3">
      <button
        type="button"
        onClick={onClose}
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
        {isSubmitting ? t('common.loading') : t('inventory.addItem')}
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('inventory.createSkuTitle')}
      subtitle={t('inventory.createSkuSubtitle')}
      icon={<Package className="w-5 h-5 text-emerald-400" />}
      maxWidth="lg"
      footer={footerContent}
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">{t('inventory.skuCode')}</label>
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="e.g. CBL-CAT6-305M"
              required
              className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">{t('inventory.category')}</label>
            <ComboBox
              options={categoryOptions}
              value={categoryId || category}
              onChange={handleCategoryChange}
              placeholder={t('common.selectOption')}
              searchPlaceholder={t('modules.assets.selectCategory') || 'Search category...'}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">{t('inventory.itemName')} *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Cat6 UTP 23AWG Solid Bulk Cable 305m Spool"
            required
            className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">{t('inventory.unit')}</label>
            <ComboBox
              options={UOM_OPTIONS}
              value={unitOfMeasure}
              onChange={setUnitOfMeasure}
              placeholder={t('common.selectOption')}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">{t('inventory.packagingContainer')}</label>
            <ComboBox
              options={PACKAGE_UNIT_OPTIONS}
              value={packageUnit}
              onChange={setPackageUnit}
              placeholder={t('common.selectOption')}
            />
          </div>
        </div>

        {packageUnit !== 'none' && (
          <div className="p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl space-y-2">
            <div className="flex items-center space-x-2 text-emerald-400 font-semibold text-xs">
              <Layers className="w-4 h-4" />
              <span>{t('inventory.conversionConfig')}</span>
            </div>
            <div>
              <label className="block text-[11px] text-slate-300 mb-1">
                {t('inventory.capacityPer', { packageUnit, unitOfMeasure })}
              </label>
              <input
                type="number"
                step="any"
                min="0.1"
                value={packageSize}
                onChange={(e) => setPackageSize(parseFloat(e.target.value) || 0)}
                placeholder="e.g. 305"
                className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-1.5 text-xs text-foreground font-mono focus:outline-none focus:border-emerald-500"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                1 {packageUnit} = {packageSize} {unitOfMeasure}. System will display both total {unitOfMeasure} and full/open {packageUnit} counts.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">{t('inventory.minAlert')} ({unitOfMeasure})</label>
            <input
              type="number"
              step="any"
              value={minStockAlert}
              onChange={(e) => setMinStockAlert(parseFloat(e.target.value) || 0)}
              className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">{t('inventory.maxLevel')} ({unitOfMeasure})</label>
            <input
              type="number"
              step="any"
              value={maxStockLevel}
              onChange={(e) => setMaxStockLevel(parseFloat(e.target.value) || 0)}
              className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
