import React, { useState, useEffect } from 'react';
import { Asset, Location } from '../types';
import { request } from '../lib/api';
import { Server, Layers, AlertCircle } from 'lucide-react';
import { Modal } from './common/Modal';
import { UnmountedAssetSelector } from './asset/UnmountedAssetSelector';
import { ComboBox, ComboBoxOption } from './common/ComboBox';

interface MountAssetModalProps {
  initialAsset?: Asset | null;
  targetRack?: Location | null;
  initialUSlot?: number;
  locationsList: Location[];
  onClose: () => void;
  onSuccess: () => void;
}

const RACK_FACE_OPTIONS: ComboBoxOption[] = [
  { value: 'front', label: 'Front Face' },
  { value: 'rear', label: 'Rear Face' },
  { value: 'both', label: 'Full Depth / Both Faces' },
];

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

  const rackOptions: ComboBoxOption[] = racks.map((r) => ({
    value: r.id,
    label: `${r.name} (${r.capacity_total || 42}U)`,
    sublabel: r.name_path || undefined,
  }));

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

  const footerContent = (
    <div className="flex items-center justify-end space-x-3">
      <button
        type="button"
        onClick={onClose}
        className="px-4 py-2 rounded-xl text-xs font-semibold text-foreground bg-surface-elevated hover:bg-surface border border-border transition"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={handleSubmit}
        disabled={isSubmitting || !selectedAssetId || !selectedRackId}
        className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white shadow-lg shadow-emerald-900/20 transition flex items-center gap-1.5"
      >
        <Layers className="w-3.5 h-3.5" />
        {isSubmitting ? 'Mounting...' : 'Mount into Rack'}
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Mount Asset into Rack"
      subtitle="Allocate U-slots in datacenter equipment rack"
      icon={<Server className="w-5 h-5" />}
      maxWidth="lg"
      footer={footerContent}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs p-3 rounded-xl flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <UnmountedAssetSelector
          initialAsset={initialAsset}
          availableAssets={availableAssets}
          selectedAssetId={selectedAssetId}
          onSelectAssetId={setSelectedAssetId}
        />

        {/* Target Rack */}
        <div>
          <label className="text-xs font-semibold text-slate-400 block mb-1.5">Target Equipment Rack</label>
          <ComboBox
            options={rackOptions}
            value={selectedRackId}
            onChange={setSelectedRackId}
            placeholder="Select a Rack..."
            searchPlaceholder="Search rack name or path..."
          />
        </div>

        {/* U Position & Face */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1.5">
              Starting Unit Slot (1 - {maxU})
            </label>
            <input
              type="number"
              min={1}
              max={maxU}
              value={uStart}
              onChange={(e) => setUStart(Math.max(1, Math.min(maxU, parseInt(e.target.value) || 1)))}
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500"
            />
            {selectedAsset && selectedAsset.form_factor_u > 1 && (
              <span className="text-[10px] text-slate-400 mt-1 block font-mono">
                Occupies U{uStart} - U{uStart + selectedAsset.form_factor_u - 1} ({selectedAsset.form_factor_u}U)
              </span>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1.5">Mounting Face</label>
            <ComboBox
              options={RACK_FACE_OPTIONS}
              value={rackFace}
              onChange={(v) => setRackFace(v as any)}
              placeholder="Select mounting face"
              searchPlaceholder="Search face..."
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
