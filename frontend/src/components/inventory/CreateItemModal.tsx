import React, { useState } from 'react';
import { AlertCircle, Package } from 'lucide-react';
import { request } from '../../lib/api';
import { Modal } from '../common/Modal';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';

interface CreateItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CATEGORY_OPTIONS: ComboBoxOption[] = [
  { value: 'Transceivers', label: 'Transceivers & SFPs' },
  { value: 'Fiber Optics', label: 'Fiber Optics (LC/SC/MPO)' },
  { value: 'Copper Cables', label: 'Copper Cables (Cat6A/DAC)' },
  { value: 'Storage Drives', label: 'Storage Drives & Spares' },
  { value: 'Hardware Mounting', label: 'Mounting & Screws' },
  { value: 'Power & PDU', label: 'Power & C13/C14' },
  { value: 'Consumables', label: 'General Consumables' },
];

const UOM_OPTIONS: ComboBoxOption[] = [
  { value: 'pcs', label: 'pcs (Units)' },
  { value: 'rolls', label: 'rolls' },
  { value: 'boxes', label: 'boxes' },
  { value: 'meters', label: 'meters' },
  { value: 'packs', label: 'packs' },
];

export const CreateItemModal: React.FC<CreateItemModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Transceivers');
  const [unitOfMeasure, setUnitOfMeasure] = useState('pcs');
  const [minStockAlert, setMinStockAlert] = useState(10);
  const [maxStockLevel, setMaxStockLevel] = useState(100);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
          unit_of_measure: unitOfMeasure,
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
        className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors disabled:opacity-50"
      >
        {isSubmitting ? 'Creating...' : 'Register Item'}
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Register New Inventory SKU"
      subtitle="Define catalog items, safety thresholds, and tracking metrics"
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
            <label className="block text-xs font-semibold text-slate-300 mb-1">SKU Code *</label>
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="e.g. SFP-10G-SR"
              required
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
            <ComboBox
              options={CATEGORY_OPTIONS}
              value={category}
              onChange={setCategory}
              placeholder="Select category"
              searchPlaceholder="Search category..."
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Item / Part Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. 10GBASE-SR SFP+ 850nm 300m Transceiver Module"
            required
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Unit of Measure</label>
            <ComboBox
              options={UOM_OPTIONS}
              value={unitOfMeasure}
              onChange={setUnitOfMeasure}
              placeholder="UOM"
              searchPlaceholder="Search UOM..."
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Min Stock Alert</label>
            <input
              type="number"
              min="0"
              value={minStockAlert}
              onChange={(e) => setMinStockAlert(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Max Stock Level</label>
            <input
              type="number"
              min="1"
              value={maxStockLevel}
              onChange={(e) => setMaxStockLevel(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
