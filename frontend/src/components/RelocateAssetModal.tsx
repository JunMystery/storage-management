import React, { useState, useEffect } from 'react';
import { Asset, Location } from '../types';
import { request } from '../lib/api';
import { X, MapPin, AlertCircle, ArrowRightLeft } from 'lucide-react';

interface RelocateAssetModalProps {
  initialAsset?: Asset | null;
  targetLocation?: Location | null;
  locationsList: Location[];
  onClose: () => void;
  onSuccess: () => void;
}

export const RelocateAssetModal: React.FC<RelocateAssetModalProps> = ({
  initialAsset,
  targetLocation,
  locationsList,
  onClose,
  onSuccess,
}) => {
  const [selectedAssetId, setSelectedAssetId] = useState<string>(initialAsset?.id || '');
  const [availableAssets, setAvailableAssets] = useState<Asset[]>([]);
  const [destLocationId, setDestLocationId] = useState<string>(targetLocation?.id || '');
  const [reason, setReason] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const res = await request<Asset[]>('/api/v1/assets');
        setAvailableAssets(res || []);
        if (!selectedAssetId && res && res.length > 0) {
          setSelectedAssetId(res[0].id);
        }
      } catch (err) {
        console.error('Failed to load assets:', err);
      }
    };
    fetchAssets();
  }, [initialAsset]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssetId) {
      setErrorMsg('Please select an asset to relocate.');
      return;
    }
    if (!destLocationId) {
      setErrorMsg('Please select a destination shelf, bin, or room.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);

    try {
      await request(`/api/v1/assets/${selectedAssetId}/relocate`, {
        method: 'POST',
        body: JSON.stringify({
          dest_location_id: destLocationId,
          reason: reason || 'Assigned / Relocated via Web UI',
        }),
      });
      onSuccess();
      onClose();
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-surface border border-border rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-border flex items-center justify-between bg-surface-elevated">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-400">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Assign / Relocate Asset</h3>
              <p className="text-xs text-slate-400">Place hardware onto a shelf, storage bin, or room</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-surface">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {errorMsg && (
            <div className="bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs p-3 rounded-lg flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Asset Selection */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Select Hardware Device</label>
            {initialAsset ? (
              <div className="bg-surface-elevated border border-border rounded-lg p-3 text-xs text-white">
                <span className="font-mono font-bold text-sky-400">{initialAsset.asset_tag}</span> —{' '}
                {initialAsset.manufacturer} {initialAsset.model_name} (SN: {initialAsset.serial_number})
              </div>
            ) : (
              <select
                value={selectedAssetId}
                onChange={(e) => setSelectedAssetId(e.target.value)}
                className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
              >
                {availableAssets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.asset_tag} — {a.manufacturer} {a.model_name} (Status: {a.status})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Destination Location */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Destination Shelf / Location</label>
            <select
              value={destLocationId}
              onChange={(e) => setDestLocationId(e.target.value)}
              className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
            >
              <option value="">Select a Destination Location...</option>
              {locationsList.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name} ({loc.name_path}) [{loc.location_type}]
                </option>
              ))}
            </select>
          </div>

          {/* Reason / Notes */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Placement Notes / Reason</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Stored on Shelf S2 for RMA inspection or staging"
              className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-300 hover:text-white bg-surface-elevated transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !selectedAssetId || !destLocationId}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white shadow-lg shadow-sky-900/20 transition flex items-center gap-1.5"
            >
              <MapPin className="w-3.5 h-3.5" />
              {isSubmitting ? 'Assigning...' : 'Assign Location'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
