import React, { useState, useEffect, useMemo } from 'react';
import { Asset, Location } from '../types';
import { request } from '../lib/api';
import { MapPin, AlertCircle, ArrowRightLeft, Search, CheckSquare, Square } from 'lucide-react';
import { Modal } from './common/Modal';
import { ComboBox, ComboBoxOption } from './common/ComboBox';
import { useI18n } from '../i18n/useI18n';

interface RelocateAssetModalProps {
  initialAsset?: Asset | null;
  initialAssetIds?: string[];
  targetLocation?: Location | null;
  locationsList: Location[];
  onClose: () => void;
  onSuccess: () => void;
}

export const RelocateAssetModal: React.FC<RelocateAssetModalProps> = ({
  initialAsset,
  initialAssetIds = [],
  targetLocation,
  locationsList,
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>(() => {
    if (initialAsset) return [initialAsset.id];
    if (initialAssetIds && initialAssetIds.length > 0) return initialAssetIds;
    return [];
  });
  const [availableAssets, setAvailableAssets] = useState<Asset[]>([]);
  const [destLocationId, setDestLocationId] = useState<string>(targetLocation?.id || '');
  const [assetSearch, setAssetSearch] = useState<string>('');
  const [reason, setReason] = useState<string>('Assigned / Placed via Facility Topology');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (initialAsset) {
      setSelectedAssetIds([initialAsset.id]);
    } else if (initialAssetIds && initialAssetIds.length > 0) {
      setSelectedAssetIds(initialAssetIds);
    }
  }, [initialAsset, initialAssetIds]);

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
  }, [availableAssets, assetSearch]);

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
        Selected <strong className="text-foreground font-mono">{selectedAssetIds.length}</strong> asset(s)
      </span>
      <div className="flex items-center space-x-3">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-foreground bg-surface-elevated transition"
        >
          {t('common.cancel')}
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting || selectedAssetIds.length === 0 || !destLocationId}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white shadow-lg shadow-sky-900/20 transition flex items-center gap-1.5"
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>{isSubmitting ? 'Relocating...' : `Relocate (${selectedAssetIds.length})`}</span>
        </button>
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400">
            <ArrowRightLeft className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-foreground text-sm">Place Assets on Location</h3>
            <p className="text-[11px] text-slate-400">
              {targetLocObj ? `Target: ${targetLocObj.name}` : 'Assign multiple assets to rooms, shelves, or bins'}
            </p>
          </div>
        </div>
      }
      footer={footerContent}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Destination Location Selector */}
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider text-[10px]">
            Destination Location (Facility, Room, Shelf, Bin)
          </label>
          <ComboBox
            options={locationOptions}
            value={destLocationId}
            onChange={(val) => setDestLocationId(val)}
            placeholder="Search & choose destination location..."
          />
        </div>

        {/* Asset Multi-Selection Box */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider text-[10px]">
              Select Assets to Place ({selectedAssetIds.length}/{availableAssets.length})
            </label>
            <div className="flex items-center space-x-2 text-[11px]">
              <button
                type="button"
                onClick={selectAllFiltered}
                className="text-sky-400 hover:underline font-semibold"
              >
                Select Filtered
              </button>
              <span className="text-slate-600">|</span>
              <button
                type="button"
                onClick={clearSelection}
                className="text-slate-400 hover:text-foreground font-semibold"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
            <input
              type="text"
              value={assetSearch}
              onChange={(e) => setAssetSearch(e.target.value)}
              placeholder="Search by tag, model, serial..."
              className="w-full bg-surface border border-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-sky-500 transition"
            />
          </div>

          {/* Scrollable Asset List */}
          <div className="max-h-[160px] overflow-y-auto border border-border rounded-xl divide-y divide-border bg-surface custom-scrollbar">
            {filteredAssets.length === 0 ? (
              <div className="p-4 text-center text-slate-400 text-xs">No assets match your search.</div>
            ) : (
              filteredAssets.map((asset) => {
                const isSelected = selectedAssetIds.includes(asset.id);
                return (
                  <div
                    key={asset.id}
                    onClick={() => toggleSelectAsset(asset.id)}
                    className={`flex items-center justify-between p-2.5 cursor-pointer text-xs transition ${
                      isSelected ? 'bg-sky-500/10 text-sky-300' : 'hover:bg-surface-elevated text-slate-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 truncate">
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-sky-400 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                      <div className="truncate">
                        <span className="font-mono font-bold block truncate">{asset.asset_tag}</span>
                        <span className="text-[10px] text-slate-400 block truncate">
                          {asset.manufacturer} {asset.model_name} • SN: {asset.serial_number}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-surface-elevated border border-border shrink-0 ml-2">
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
          <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider text-[10px]">
            Placement Reason / Audit Ledger Note
          </label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason for movement or location assignment..."
            className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-sky-500 transition"
          />
        </div>
      </form>
    </Modal>
  );
};
