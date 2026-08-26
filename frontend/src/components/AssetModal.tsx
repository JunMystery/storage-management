import React, { useState, useEffect } from 'react';
import { Server, Check, X } from 'lucide-react';
import { Asset, Location } from '../types';
import { api } from '../lib/api';
import { AssetIdentityFields } from './asset/AssetIdentityFields';
import { AssetNetworkSpecsFields } from './asset/AssetNetworkSpecsFields';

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

  const [assetTag, setAssetTag] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [modelName, setModelName] = useState('');
  const [deviceType, setDeviceType] = useState('server');
  const [formFactorU, setFormFactorU] = useState(1);
  const [primaryIP, setPrimaryIP] = useState('');
  const [primaryMAC, setPrimaryMAC] = useState('');
  const [mgmtIP, setMgmtIP] = useState('');
  const [locationId, setLocationId] = useState('');
  const [powerWatts, setPowerWatts] = useState(0);
  const [specsJSON, setSpecsJSON] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialAsset) {
      setAssetTag(initialAsset.asset_tag);
      setSerialNumber(initialAsset.serial_number);
      setManufacturer(initialAsset.manufacturer);
      setModelName(initialAsset.model_name);
      setDeviceType(initialAsset.device_type);
      setFormFactorU(initialAsset.form_factor_u);
      setPrimaryIP(initialAsset.primary_ip || '');
      setPrimaryMAC(initialAsset.primary_mac || '');
      setMgmtIP(initialAsset.mgmt_ip || '');
      setLocationId(initialAsset.location_id || '');
      setPowerWatts(initialAsset.power_watts || 0);
      setSpecsJSON(initialAsset.specs_json || '');
      setNotes(initialAsset.notes || '');
    }
  }, [initialAsset]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload: Partial<Asset> = {
      asset_tag: assetTag.trim(),
      serial_number: serialNumber.trim(),
      manufacturer: manufacturer.trim(),
      model_name: modelName.trim(),
      device_type: deviceType,
      form_factor_u: Number(formFactorU) || 1,
      primary_ip: primaryIP.trim() || undefined,
      primary_mac: primaryMAC.trim() || undefined,
      mgmt_ip: mgmtIP.trim() || undefined,
      location_id: locationId || undefined,
      power_watts: Number(powerWatts) || 0,
      specs_json: specsJSON.trim() || undefined,
      notes: notes.trim() || undefined,
      status: isEdit ? initialAsset.status : 'in_stock',
      condition: isEdit ? initialAsset.condition : 'good',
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
          <AssetIdentityFields
            assetTag={assetTag}
            setAssetTag={setAssetTag}
            serialNumber={serialNumber}
            setSerialNumber={setSerialNumber}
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
            locationId={locationId}
            setLocationId={setLocationId}
            locationsList={locationsList}
          />

          <AssetNetworkSpecsFields
            primaryIP={primaryIP}
            setPrimaryIP={setPrimaryIP}
            primaryMAC={primaryMAC}
            setPrimaryMAC={setPrimaryMAC}
            mgmtIP={mgmtIP}
            setMgmtIP={setMgmtIP}
            specsJSON={specsJSON}
            setSpecsJSON={setSpecsJSON}
            notes={notes}
            setNotes={setNotes}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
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
              <Check className="w-4 h-4" />
              {submitting ? 'Saving...' : isEdit ? 'Update Hardware' : 'Register Hardware'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
