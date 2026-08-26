import React, { useState, useEffect, useMemo } from 'react';
import { Asset, Location } from '../types';
import { request } from '../lib/api';
import { MapPin, AlertCircle, ArrowRightLeft, Search, CheckSquare, Square } from 'lucide-react';
import { Modal } from './common/Modal';
import { ComboBox, ComboBoxOption } from './common/ComboBox';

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
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>(initialAsset ? [initialAsset.id] : []);
  const [availableAssets, setAvailableAssets] = useState<Asset[]>([]);
  const [destLocationId, setDestLocationId] = useState<string>(targetLocation?.id || '');
  const [assetSearch, setAssetSearch] = useState<string>('');
  const [filterUnplacedOnly, setFilterUnplacedOnly] = useState<boolean>(true);
  const [reason, setReason] = useState<string>('Assigned / Placed via Facility Topology');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (targetLocation?.id) {
      setDestLocationId(targetLocation.id);
    }
  }, [targetLocation]);

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const res = await request<Asset[]>('/api/v1/assets');
        setAvailableAssets(res || []);
      } catch (err) {
        console.error('Failed to load assets:', err);
      }
    };
    fetchAssets();
  }, []);

  const locationOptions: ComboBoxOption[] = locationsList.map((loc) => ({
    value: loc.id,
    label: `${loc.name} [${loc.location_type}]`,
    sublabel: loc.name_path || undefined,
  }));

  const filteredAssets = useMemo(() => {
    let list = availableAssets;
    if (filterUnplacedOnly) {
      list = list.filter((a) => !a.location_id || a.status === 'in_stock');
    }
    if (assetSearch.trim()) {
      const q = assetSearch.toLowerCase();
      list = list.filter(
        (a) =>
          a.asset_tag.toLowerCase().includes(q) ||
          a.manufacturer.toLowerCase().includes(q) ||
          a.model_name.toLowerCase().includes(q) ||
          a.serial_number.toLowerCase().includes(q)
      );
    }
    return list;
  }, [availableAssets, filterUnplacedOnly, assetSearch]);

  const toggleSelectAsset = (id: string) => {
    setSelectedAssetIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const selectAllFiltered = () => {
    const ids = filteredAssets.map((a) => a.id);
    setSelectedAssetIds((prev) => Array.from(new Set([...prev, ...ids])));
  };

  const clearSelection = () => {
    setSelectedAssetIds([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedAssetIds.length === 0) {
      setErrorMsg('Please select at least one hardware asset.');
      return;
    }
    if (!destLocationId) {
      setErrorMsg('Please select a destination room, shelf, or facility.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);

    try {
      await Promise.all(
        selectedAssetIds.map((assetId) =>
          request(`/api/v1/assets/${assetId}/relocate`, {
            method: 'POST',
            body: JSON.stringify({
              dest_location_id: destLocationId,
              reason: reason || 'Batch Placement via Facility Topology',
            }),
          })
        )
      );
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to relocate selected assets');
    } finally {
      setIsSubmitting(false);
    }
  };

  const targetLocObj = locationsList.find((l) => l.id === destLocationId);

  const footerContent = (
    <div className="flex items-center justify-between w-full">
      <span className="text-xs text-slate-400">
        Selected <strong className="text-white font-mono">{selectedAssetIds.length}</strong> asset(s)
      </span>
      <div className="flex items-center space-x-3">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 transition"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting || selectedAssetIds.length === 0 || !destLocationId}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white shadow-lg shadow-sky-900/20 transition flex items-center gap-1.5"
        >
          <MapPin className="w-3.5 h-3.5" />
          {isSubmitting ? 'Placing Assets...' : `Place ${selectedAssetIds.length} Asset(s)`}
        </button>
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={initialAsset ? `Relocate ${initialAsset.asset_tag}` : `Place Assets on Location`}
      subtitle={targetLocObj ? `Target Destination: ${targetLocObj.name_path || targetLocObj.name}` : 'Assign hardware to room, cage, shelf, or bay'}
      icon={<ArrowRightLeft className="w-5 h-5 text-sky-400" />}
      maxWidth="xl"
      footer={footerContent}
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {errorMsg && (
          <div className="bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs p-3 rounded-xl flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Destination Location Dropdown */}
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">Target Location *</label>
          <ComboBox
            options={locationOptions}
            value={destLocationId}
            onChange={setDestLocationId}
            placeholder="Select a Destination Location..."
            searchPlaceholder="Search destination location..."
          />
        </div>

        {/* Asset Selection (Single vs Multi-Select) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Select Assets to Place ({selectedAssetIds.length} chosen)
            </label>
            {!initialAsset && (
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setFilterUnplacedOnly(!filterUnplacedOnly)}
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded transition ${
                    filterUnplacedOnly ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {filterUnplacedOnly ? 'Unplaced Only' : 'All Assets'}
                </button>
                <button type="button" onClick={selectAllFiltered} className="text-[11px] text-sky-400 hover:underline">
                  Select All ({filteredAssets.length})
                </button>
                <button type="button" onClick={clearSelection} className="text-[11px] text-slate-400 hover:underline">
                  Clear
                </button>
              </div>
            )}
          </div>

          {!initialAsset && (
            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
              <input
                type="text"
                value={assetSearch}
                onChange={(e) => setAssetSearch(e.target.value)}
                placeholder="Search by tag, model, serial..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>
          )}

          <div className="max-h-48 overflow-y-auto bg-slate-800/60 border border-slate-700/80 rounded-xl p-2 space-y-1 divide-y divide-slate-700/40">
            {filteredAssets.length === 0 ? (
              <div className="py-6 text-center text-slate-500 text-xs">No matching assets available for placement.</div>
            ) : (
              filteredAssets.map((asset) => {
                const isChecked = selectedAssetIds.includes(asset.id);
                return (
                  <div
                    key={asset.id}
                    onClick={() => toggleSelectAsset(asset.id)}
                    className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition ${
                      isChecked ? 'bg-sky-500/15 text-white' : 'hover:bg-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 truncate">
                      {isChecked ? <CheckSquare className="w-4 h-4 text-sky-400 shrink-0" /> : <Square className="w-4 h-4 text-slate-500 shrink-0" />}
                      <span className="font-mono font-bold text-sky-400">{asset.asset_tag}</span>
                      <span className="truncate">{asset.manufacturer} {asset.model_name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">SN: {asset.serial_number}</span>
                    </div>
                    <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-400">
                      {asset.status}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Reason / Notes */}
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">Placement Reason / Audit Ledger Note</label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Staged for commissioning or shelf relocation"
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
          />
        </div>
      </form>
    </Modal>
  );
};
