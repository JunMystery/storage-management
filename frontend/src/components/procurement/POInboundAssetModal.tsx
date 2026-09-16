import React, { useState, useEffect, useMemo } from 'react';
import { Location, Item, Order } from '../../types';
import { api, request } from '../../lib/api';
import { Modal } from '../common/Modal';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { ShieldCheck, AlertCircle, Zap, Box } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface POInboundAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialLocationId?: string;
}

export const POInboundAssetModal: React.FC<POInboundAssetModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialLocationId,
}) => {
  const { t } = useI18n();
  const [orders, setOrders] = useState<Order[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);

  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [selectedSKU, setSelectedSKU] = useState<string>('');
  const [targetLocationId, setTargetLocationId] = useState<string>(initialLocationId || '');
  const [manufacturer, setManufacturer] = useState<string>('Dell Technologies');
  const [modelName, setModelName] = useState<string>('PowerEdge R750');
  const [deviceType, setDeviceType] = useState<string>('server');
  const [formFactorU, setFormFactorU] = useState<number>(2);
  const [powerWatts, setPowerWatts] = useState<number>(750);
  const [purchaseCost, setPurchaseCost] = useState<number>(4500);
  const [warrantyExpiry, setWarrantyExpiry] = useState<string>('');
  const [tagPrefix, setTagPrefix] = useState<string>('AST-');
  const [notes, setNotes] = useState<string>('');
  const [snRawInput, setSnRawInput] = useState<string>('');
  const [isGeneratingAdhoc, setIsGeneratingAdhoc] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    const loadPrereqs = async () => {
      try {
        const [ordRes, itemRes, locRes] = await Promise.all([
          api.listOrders('inbound_po'),
          request<Item[]>('/api/v1/items'),
          request<Location[]>('/api/v1/locations/tree'),
        ]);
        setOrders(ordRes || []);
        setItems(itemRes || []);
        setLocations(locRes || []);
        if (ordRes && ordRes.length > 0 && !selectedOrderId) {
          const approved = ordRes.find((o) => o.status === 'approved') || ordRes[0];
          setSelectedOrderId(approved.id);
        }
        if (locRes && locRes.length > 0 && !targetLocationId) {
          setTargetLocationId(locRes[0].id);
        }
      } catch (err: any) {
        console.error('Failed to load PO inbound prereqs:', err);
      }
    };
    loadPrereqs();
  }, [isOpen]);

  const parsedSerialNumbers = useMemo(() => {
    return snRawInput
      .split(/[\n,\s]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  }, [snRawInput]);

  const handleSelectSKU = (sku: string) => {
    setSelectedSKU(sku);
    const it = items.find((i) => i.sku === sku);
    if (it) {
      setModelName(it.name);
      if (it.category === 'servers' || it.category === 'hardware') setDeviceType('server');
      else if (it.category === 'networking' || it.category === 'optics') setDeviceType('switch');
    }
  };

  const handleGenerateAdHocPO = async () => {
    setIsGeneratingAdhoc(true);
    setErrorMsg('');
    try {
      const qty = Math.max(parsedSerialNumbers.length || 1, 1);
      const newPO = await api.generateAdHocPO({
        item_sku: selectedSKU || 'GEN-SRV-SKU',
        item_name: modelName || 'Ad-Hoc Equipment Inbound',
        quantity: qty,
        unit_price: purchaseCost,
        location_id: targetLocationId,
        notes: notes || '1-Click Ad-Hoc Generated PO',
      });
      setOrders((prev) => [newPO, ...prev]);
      setSelectedOrderId(newPO.id);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to generate Ad-Hoc PO');
    } finally {
      setIsGeneratingAdhoc(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderId) {
      setErrorMsg('Please select a valid Purchase Order or generate an Ad-Hoc PO.');
      return;
    }
    if (parsedSerialNumbers.length === 0) {
      setErrorMsg('Please input at least one Serial Number.');
      return;
    }
    if (!targetLocationId) {
      setErrorMsg('Please select a target receiving location.');
      return;
    }
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      await api.receiveAssets({
        order_id: selectedOrderId,
        item_sku: selectedSKU,
        target_location_id: targetLocationId,
        serial_numbers: parsedSerialNumbers,
        asset_tag_prefix: tagPrefix || 'AST-',
        manufacturer: manufacturer || 'Generic',
        model_name: modelName || 'Hardware Asset',
        device_type: deviceType || 'server',
        form_factor_u: Number(formFactorU) || 1,
        power_watts: Number(powerWatts) || 0,
        purchase_cost: Number(purchaseCost) || 0,
        warranty_expiry: warrantyExpiry || undefined,
        notes,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to inbound assets against PO');
    } finally {
      setIsSubmitting(false);
    }
  };

  const poOptions: ComboBoxOption[] = orders.map((o) => ({
    value: o.id,
    label: `${o.order_number} [${o.status.toUpperCase()}]`,
    sublabel: o.notes || undefined,
  }));
  const itemOptions: ComboBoxOption[] = items.map((it) => ({
    value: it.sku,
    label: `${it.sku} — ${it.name}`,
    sublabel: `Category: ${it.category}`,
  }));
  const locOptions: ComboBoxOption[] = locations.map((l) => ({
    value: l.id,
    label: `${l.name} [${l.location_type}]`,
    sublabel: l.name_path || undefined,
  }));

  const footer = (
    <div className="flex items-center justify-between w-full">
      <span className="text-xs text-slate-400">
        Inbounding <strong className="text-foreground font-mono">{parsedSerialNumbers.length}</strong> device(s)
      </span>
      <div className="flex items-center space-x-3">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-foreground bg-surface-elevated hover:bg-surface border border-border transition">
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting || parsedSerialNumbers.length === 0 || !selectedOrderId}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white shadow transition flex items-center gap-1.5"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          {isSubmitting ? 'Inbounding...' : `Receive ${parsedSerialNumbers.length} Asset(s)`}
        </button>
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="PO Inbound & Multi-Serial Asset Intake"
      subtitle="Govern hardware creation through Purchase Orders with bulk serial registration"
      icon={<Box className="w-5 h-5 text-emerald-400" />}
      maxWidth="2xl"
      footer={footer}
    >
      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        {errorMsg && (
          <div className="bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs p-2.5 rounded-xl flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
        <div className="bg-surface-elevated/40 border border-border p-3 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <label className="font-semibold text-foreground">1. Purchase Order (PO) Reference *</label>
            <button
              type="button"
              onClick={handleGenerateAdHocPO}
              disabled={isGeneratingAdhoc}
              className="flex items-center gap-1 px-2 py-0.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 rounded-md text-[11px] font-semibold transition"
            >
              <Zap className="w-3 h-3 text-amber-400" />
              {isGeneratingAdhoc ? 'Generating...' : '1-Click Ad-Hoc PO'}
            </button>
          </div>
          <ComboBox options={poOptions} value={selectedOrderId} onChange={setSelectedOrderId} placeholder={t('procurement.selectApprovedPo')} searchPlaceholder={t('procurement.searchPoNumber')} />
        </div>
        <div className="bg-surface-elevated/40 border border-border p-3 rounded-xl space-y-2.5">
          <label className="font-semibold text-foreground block">2. Shared Device Catalog Specs</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <div>
              <span className="text-slate-400 block mb-0.5">Catalog Blueprint SKU</span>
              <ComboBox options={itemOptions} value={selectedSKU} onChange={handleSelectSKU} placeholder={t('procurement.chooseBlueprintSku')} searchPlaceholder={t('procurement.searchSku')} />
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Manufacturer *</span>
              <input type="text" value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-foreground placeholder-slate-400" />
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Model Name *</span>
              <input type="text" value={modelName} onChange={(e) => setModelName(e.target.value)} className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-foreground placeholder-slate-400" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <span className="text-slate-400 block mb-0.5">Form (U)</span>
                <input type="number" min="1" max="10" value={formFactorU} onChange={(e) => setFormFactorU(Number(e.target.value))} className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-foreground" />
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Power (W)</span>
                <input type="number" value={powerWatts} onChange={(e) => setPowerWatts(Number(e.target.value))} className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-foreground" />
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Cost ($)</span>
                <input type="number" value={purchaseCost} onChange={(e) => setPurchaseCost(Number(e.target.value))} className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-foreground" />
              </div>
            </div>
          </div>
        </div>
        <div className="bg-surface-elevated/40 border border-border p-3 rounded-xl space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="font-semibold text-foreground">3. Serial Numbers Input ({parsedSerialNumbers.length} detected) *</label>
            <span className="text-[11px] text-slate-400">Paste multiple SNs (newline or comma)</span>
          </div>
          <textarea
            rows={3}
            value={snRawInput}
            onChange={(e) => setSnRawInput(e.target.value)}
            placeholder={`SN-R750-00101\nSN-R750-00102\nSN-R750-00103`}
            className="w-full bg-surface border border-border rounded-lg p-2 font-mono text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <div>
            <label className="font-semibold text-foreground block mb-0.5">Target Location *</label>
            <ComboBox options={locOptions} value={targetLocationId} onChange={setTargetLocationId} placeholder={t('procurement.selectTargetLocation')} searchPlaceholder={t('locations.searchLocations')} />
          </div>
          <div>
            <label className="font-semibold text-foreground block mb-0.5">Asset Tag Prefix</label>
            <input type="text" value={tagPrefix} onChange={(e) => setTagPrefix(e.target.value)} className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-foreground placeholder-slate-400" />
          </div>
          <div>
            <label className="font-semibold text-foreground block mb-0.5">Warranty Expiry</label>
            <input type="date" value={warrantyExpiry} onChange={(e) => setWarrantyExpiry(e.target.value)} className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-foreground" />
          </div>
        </div>
        <div>
          <label className="font-semibold text-foreground block mb-0.5">PO Receipt Notes</label>
          <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t('procurement.intakeNotesPlaceholder')} className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-foreground placeholder-slate-400" />
        </div>
      </form>
    </Modal>
  );
};
