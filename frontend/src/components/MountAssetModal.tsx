import React, { useState, useEffect } from 'react';
import { Asset, Location } from '../types';
import { request } from '../lib/api';
import { X, Server, Layers, AlertCircle } from 'lucide-react';

interface MountAssetModalProps {
  initialAsset?: Asset | null;
  targetRack?: Location | null;
  initialUSlot?: number;
  locationsList: Location[];
  onClose: () => void;
  onSuccess: () => void;
}

export const MountAssetModal: React.FC<MountAssetModalProps> = ({
  initialAsset,
  targetRack,
  initialUSlot,
  locationsList,
  onClose,
  onSuccess,
}) => {
  const [selectedAssetId, setSelectedAssetId] = useState<string>(initialAsset?.id || '');
  const [availableAssets, setAvailableAssets] = useState<Asset[]>([]);
  const [selectedRackId, setSelectedRackId] = useState<string>(targetRack?.id || '');
  const [uStart, setUStart] = useState<number>(initialUSlot || 1);
  const [rackFace, setRackFace] = useState<'front' | 'rear' | 'both'>('front');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const racks = locationsList.filter((l) => l.location_type === 'rack');
  const currentRack = racks.find((r) => r.id === selectedRackId) || targetRack;
  const maxU = currentRack?.capacity_total || 42;

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const res = await request<Asset[]>('/api/v1/assets');
        const inStock = (res || []).filter(
          (a) => a.status === 'in_stock' || a.id === initialAsset?.id
        );
        setAvailableAssets(inStock);
        if (!selectedAssetId && inStock.length > 0) {
          setSelectedAssetId(inStock[0].id);
        }
      } catch (err) {
        console.error('Failed to load in-stock assets:', err);
      }
    };
    fetchAssets();
  }, [initialAsset]);

  const selectedAsset =
    initialAsset && initialAsset.id === selectedAssetId
      ? initialAsset
      : availableAssets.find((a) => a.id === selectedAssetId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssetId) {
      setErrorMsg('Please select an asset to mount.');
      return;
    }
    if (!selectedRackId) {
      setErrorMsg('Please select a target equipment rack.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);

    try {
      await request(`/api/v1/assets/${selectedAssetId}/mount`, {
        method: 'POST',
        body: JSON.stringify({
          rack_location_id: selectedRackId,
          rack_unit_start: Number(uStart),
          rack_face: rackFace,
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
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Mount Asset into Rack</h3>
              <p className="text-xs text-slate-400">Allocate U-slots in datacenter equipment rack</p>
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
                <span className="font-mono font-bold text-emerald-400">{initialAsset.asset_tag}</span> —{' '}
                {initialAsset.manufacturer} {initialAsset.model_name} ({initialAsset.form_factor_u}U)
              </div>
            ) : availableAssets.length === 0 ? (
              <div className="text-xs text-amber-400 bg-amber-950/30 border border-amber-500/30 p-3 rounded-lg">
                No unmounted or in-stock hardware devices available. Register a device first.
              </div>
            ) : (
              <select
                value={selectedAssetId}
                onChange={(e) => setSelectedAssetId(e.target.value)}
                className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                {availableAssets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.asset_tag} — {a.manufacturer} {a.model_name} ({a.form_factor_u}U, SN: {a.serial_number})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Target Rack */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Target Equipment Rack</label>
            <select
              value={selectedRackId}
              onChange={(e) => setSelectedRackId(e.target.value)}
              className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="">Select a Rack...</option>
              {racks.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.name_path}) — {r.capacity_total || 42}U
                </option>
              ))}
            </select>
          </div>

          {/* U Position & Face */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                Starting Unit Slot (1 - {maxU})
              </label>
              <input
                type="number"
                min={1}
                max={maxU}
                value={uStart}
                onChange={(e) => setUStart(Math.max(1, Math.min(maxU, parseInt(e.target.value) || 1)))}
                className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
              />
              {selectedAsset && selectedAsset.form_factor_u > 1 && (
                <span className="text-[10px] text-slate-400 mt-1 block font-mono">
                  Occupies U{uStart} - U{uStart + selectedAsset.form_factor_u - 1} ({selectedAsset.form_factor_u}U)
                </span>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">Mounting Face</label>
              <select
                value={rackFace}
                onChange={(e) => setRackFace(e.target.value as any)}
                className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="front">Front Face</option>
                <option value="rear">Rear Face</option>
                <option value="both">Full Depth / Both Faces</option>
              </select>
            </div>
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
              disabled={isSubmitting || !selectedAssetId || !selectedRackId}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white shadow-lg shadow-emerald-900/20 transition flex items-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5" />
              {isSubmitting ? 'Mounting...' : 'Mount into Rack'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
