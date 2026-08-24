import React, { useState, useEffect } from 'react';
import { Server, X, Save } from 'lucide-react';
import { Asset, Location } from '../types';
import { api } from '../lib/api';

interface AssetModalProps {
  initialAsset?: Asset | null;
  locationsList: Location[];
  onClose: () => void;
  onSuccess: () => void;
}

export const AssetModal: React.FC<AssetModalProps> = ({
  initialAsset,
  locationsList,
  onClose,
  onSuccess,
}) => {
  const isEdit = !!initialAsset;
  const [assetTag, setAssetTag] = useState(initialAsset?.asset_tag || '');
  const [serialNumber, setSerialNumber] = useState(initialAsset?.serial_number || '');
  const [manufacturer, setManufacturer] = useState(initialAsset?.manufacturer || '');
  const [modelName, setModelName] = useState(initialAsset?.model_name || '');
  const [deviceType, setDeviceType] = useState(initialAsset?.device_type || 'server');
  const [formFactorU, setFormFactorU] = useState<number>(initialAsset?.form_factor_u || 1);
  const [locationId, setLocationId] = useState(initialAsset?.location_id || '');
  const [primaryIp, setPrimaryIp] = useState(initialAsset?.primary_ip || '');
  const [mgmtIp, setMgmtIp] = useState(initialAsset?.mgmt_ip || '');
  const [powerWatts, setPowerWatts] = useState<number>(initialAsset?.power_watts || 350);
  const [status, setStatus] = useState<any>(initialAsset?.status || 'in_stock');
  const [condition, setCondition] = useState(initialAsset?.condition || 'good');
  const [assignedProject, setAssignedProject] = useState(initialAsset?.assigned_project || '');
  const [notes, setNotes] = useState(initialAsset?.notes || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialAsset) {
      setAssetTag(initialAsset.asset_tag);
      setSerialNumber(initialAsset.serial_number);
      setManufacturer(initialAsset.manufacturer);
      setModelName(initialAsset.model_name);
      setDeviceType(initialAsset.device_type);
      setFormFactorU(initialAsset.form_factor_u || 1);
      setLocationId(initialAsset.location_id || '');
      setPrimaryIp(initialAsset.primary_ip || '');
      setMgmtIp(initialAsset.mgmt_ip || '');
      setPowerWatts(initialAsset.power_watts || 350);
      setStatus(initialAsset.status);
      setCondition(initialAsset.condition || 'good');
      setAssignedProject(initialAsset.assigned_project || '');
      setNotes(initialAsset.notes || '');
    }
  }, [initialAsset]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetTag.trim() || !serialNumber.trim() || !manufacturer.trim() || !modelName.trim()) {
      setError('Asset tag, serial number, manufacturer, and model name are required.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload: Partial<Asset> = {
      asset_tag: assetTag.trim(),
      serial_number: serialNumber.trim(),
      manufacturer: manufacturer.trim(),
      model_name: modelName.trim(),
      device_type: deviceType,
      form_factor_u: Number(formFactorU) || 1,
      location_id: locationId || undefined,
      primary_ip: primaryIp.trim() || undefined,
      mgmt_ip: mgmtIp.trim() || undefined,
      power_watts: Number(powerWatts) || 0,
      status: status,
      condition: condition,
      assigned_project: assignedProject.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    try {
      if (isEdit && initialAsset) {
        await api.updateAsset(initialAsset.id, payload);
      } else {
        await api.createAsset(payload);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save asset device');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 space-y-4 shadow-2xl my-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Server className="w-5 h-5 text-emerald-400" />
            {isEdit ? `Edit Hardware Device: ${initialAsset?.asset_tag}` : 'Register New Hardware Device'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-400 uppercase mb-1">Asset Tag *</label>
              <input
                type="text"
                required
                placeholder="e.g. SRV-001"
                value={assetTag}
                onChange={(e) => setAssetTag(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-400 uppercase mb-1">Serial Number *</label>
              <input
                type="text"
                required
                placeholder="e.g. SN-Dell98765"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-400 uppercase mb-1">Manufacturer *</label>
              <input
                type="text"
                required
                placeholder="e.g. Dell, Cisco, HPE"
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-400 uppercase mb-1">Model Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. PowerEdge R750"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-400 uppercase mb-1">Device Type</label>
              <select
                value={deviceType}
                onChange={(e) => setDeviceType(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
              >
                <option value="server">Server</option>
                <option value="switch">Switch</option>
                <option value="router">Router</option>
                <option value="firewall">Firewall</option>
                <option value="storage">Storage Array</option>
                <option value="pdu">PDU</option>
                <option value="patch_panel">Patch Panel</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-400 uppercase mb-1">Form Factor (U)</label>
              <input
                type="number"
                min={1}
                max={12}
                value={formFactorU}
                onChange={(e) => setFormFactorU(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-400 uppercase mb-1">Power (Watts)</label>
              <input
                type="number"
                min={0}
                value={powerWatts}
                onChange={(e) => setPowerWatts(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-400 uppercase mb-1">Location</label>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
              >
                <option value="">(Unassigned Storage)</option>
                {locationsList.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.location_type})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-400 uppercase mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
              >
                <option value="in_stock">In Stock (Warehouse)</option>
                <option value="deployed">Deployed / Mounted</option>
                <option value="reserved">Reserved</option>
                <option value="in_repair">In Repair / RMA</option>
                <option value="decommissioned">Decommissioned</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-400 uppercase mb-1">Primary IP</label>
              <input
                type="text"
                placeholder="10.0.0.15"
                value={primaryIp}
                onChange={(e) => setPrimaryIp(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-400 uppercase mb-1">Management IP (iDRAC/iLO)</label>
              <input
                type="text"
                placeholder="192.168.100.15"
                value={mgmtIp}
                onChange={(e) => setMgmtIp(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-semibold shadow-lg shadow-emerald-900/20 transition"
            >
              <Save className="w-4 h-4" />
              {submitting ? 'Saving...' : isEdit ? 'Update Device' : 'Register Device'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
