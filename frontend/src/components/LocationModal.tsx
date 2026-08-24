import React, { useState, useEffect } from 'react';
import { MapPin, X, Save } from 'lucide-react';
import { Location } from '../types';
import { api } from '../lib/api';

interface LocationModalProps {
  initialLocation?: Location | null;
  locationsList: Location[];
  defaultParentId?: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const LocationModal: React.FC<LocationModalProps> = ({
  initialLocation,
  locationsList,
  defaultParentId,
  onClose,
  onSuccess,
}) => {
  const isEdit = !!initialLocation;
  const [name, setName] = useState(initialLocation?.name || '');
  const [code, setCode] = useState(initialLocation?.code || '');
  const [locationType, setLocationType] = useState<string>(initialLocation?.location_type || 'rack');
  const [parentId, setParentId] = useState<string>(initialLocation?.parent_id || defaultParentId || '');
  const [capacityTotal, setCapacityTotal] = useState<number>(initialLocation?.capacity_total || 42);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialLocation) {
      setName(initialLocation.name);
      setCode(initialLocation.code || '');
      setLocationType(initialLocation.location_type);
      setParentId(initialLocation.parent_id || '');
      setCapacityTotal(initialLocation.capacity_total || 42);
    }
  }, [initialLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Location name is required');
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload: Partial<Location> = {
      name: name.trim(),
      code: code.trim() || undefined,
      location_type: locationType,
      parent_id: parentId || undefined,
      capacity_total: locationType === 'rack' ? Number(capacityTotal) : 0,
      is_active: true,
    };

    try {
      if (isEdit && initialLocation) {
        await api.updateLocation(initialLocation.id, payload);
      } else {
        await api.createLocation(payload);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save location');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-emerald-400" />
            {isEdit ? `Edit Location: ${initialLocation?.name}` : 'Add New Facility Location / Rack'}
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
          <div>
            <label className="block font-semibold text-slate-400 uppercase mb-1">Location / Rack Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Rack A-01 or Server Room 102"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-400 uppercase mb-1">Type *</label>
              <select
                value={locationType}
                onChange={(e) => setLocationType(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
              >
                <option value="site">Site / Datacenter</option>
                <option value="building">Building / Facility</option>
                <option value="room">Room / Floor Zone</option>
                <option value="rack">Equipment Rack</option>
                <option value="shelf">Shelf / Storage Unit</option>
                <option value="bin">Bin / Drawer</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-400 uppercase mb-1">Code / Identifier</label>
              <input
                type="text"
                placeholder="e.g. RCK-A01"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-400 uppercase mb-1">Parent Location</label>
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="">(None - Top Level Root Site)</option>
              {locationsList
                .filter((l) => !isEdit || l.id !== initialLocation?.id)
                .map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.location_type}) - {loc.id_path || loc.name}
                  </option>
                ))}
            </select>
          </div>

          {locationType === 'rack' && (
            <div>
              <label className="block font-semibold text-slate-400 uppercase mb-1">Rack Total U-Height (Capacity)</label>
              <input
                type="number"
                min={1}
                max={54}
                value={capacityTotal}
                onChange={(e) => setCapacityTotal(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Standard rack heights: 42U, 45U, 48U, 24U, 12U.</span>
            </div>
          )}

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
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Location'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
