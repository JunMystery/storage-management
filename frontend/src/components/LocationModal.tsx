import React, { useState, useEffect } from 'react';
import { MapPin, Save } from 'lucide-react';
import { Location, Department } from '../types';
import { api } from '../lib/api';
import { Modal } from './common/Modal';
import { ComboBox, ComboBoxOption } from './common/ComboBox';
import { useI18n } from '../i18n/useI18n';

interface LocationModalProps {
  initialLocation?: Location | null;
  locationsList: Location[];
  defaultParentId?: string;
  departmentId?: string;
  departmentsList?: Department[];
  onClose: () => void;
  onSuccess: () => void;
}

const LOCATION_TYPE_OPTIONS: ComboBoxOption[] = [
  { value: 'site', label: 'Site / Datacenter' },
  { value: 'building', label: 'Building / Facility' },
  { value: 'room', label: 'Room / Floor Zone' },
  { value: 'rack', label: 'Equipment Rack' },
  { value: 'shelf', label: 'Shelf / Storage Unit' },
  { value: 'shelf_tier', label: 'Shelf Tier / Level' },
  { value: 'compartment', label: 'Compartment / Bay' },
  { value: 'bin', label: 'Bin / Drawer / Container' },
  { value: 'bin_slot', label: 'Bin Slot / Partition Cell' },
  { value: 'custom', label: 'Custom Location' },
];

export const LocationModal: React.FC<LocationModalProps> = ({
  initialLocation,
  locationsList,
  defaultParentId,
  departmentId,
  departmentsList = [],
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const isEdit = !!initialLocation;
  const [name, setName] = useState(initialLocation?.name || '');
  const [code, setCode] = useState(initialLocation?.code || '');
  const [locationType, setLocationType] = useState<string>(initialLocation?.location_type || 'rack');
  const [parentId, setParentId] = useState<string>(initialLocation?.parent_id || defaultParentId || '');
  const [capacityTotal, setCapacityTotal] = useState<number>(initialLocation?.capacity_total || 42);
  const [selectedDeptId, setSelectedDeptId] = useState<string>(
    initialLocation?.department_id || departmentId || departmentsList[0]?.id || ''
  );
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

  const parentOptions: ComboBoxOption[] = [
    { value: '', label: '(None - Top Level Root Site)' },
    ...locationsList
      .filter((l) => !isEdit || l.id !== initialLocation?.id)
      .map((loc) => ({
        value: loc.id,
        label: `${loc.name} (${loc.location_type})`,
        sublabel: loc.id_path || loc.name_path || undefined,
      })),
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Location name is required');
      return;
    }

    const finalDeptId = initialLocation?.department_id || departmentId || selectedDeptId;
    if (!finalDeptId) {
      setError(t('department.selectDepartment'));
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload: Partial<Location> = {
      name: name.trim(),
      code: code.trim() || undefined,
      location_type: locationType,
      parent_id: parentId || undefined,
      department_id: finalDeptId,
      capacity_total: Math.max(0, Number(capacityTotal) || 0),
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

  const footerContent = (
    <div className="flex justify-end gap-3">
      <button
        type="button"
        onClick={onClose}
        className="px-4 py-2 bg-surface-elevated hover:bg-surface text-foreground border border-border rounded-xl text-xs font-semibold transition"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={handleSubmit}
        disabled={submitting}
        className="flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-900/20 transition"
      >
        <Save className="w-4 h-4" />
        {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Location'}
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={isEdit ? `Edit Location: ${initialLocation?.name}` : 'Add New Facility Location / Rack'}
      icon={<MapPin className="w-5 h-5 text-emerald-400" />}
      maxWidth="lg"
      footer={footerContent}
    >
      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {!isEdit && !departmentId && departmentsList && departmentsList.length > 0 && (
          <div>
            <label className="block font-semibold text-slate-400 uppercase mb-1 text-[10px] tracking-wider">
              {t('department.title')} *
            </label>
            <ComboBox
              options={departmentsList.map((d) => ({
                value: d.id,
                label: `${d.name} (${d.code})`,
              }))}
              value={selectedDeptId}
              onChange={setSelectedDeptId}
              placeholder={t('department.selectDepartment')}
            />
          </div>
        )}

        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1 text-[10px] tracking-wider">
            {t('locations.locationName')} *
          </label>
          <input
            type="text"
            required
            placeholder={t('locations.namePlaceholder')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-slate-400 uppercase mb-1 text-[10px] tracking-wider">
              {t('locations.locationType')} *
            </label>
            <ComboBox
              options={LOCATION_TYPE_OPTIONS}
              value={locationType}
              onChange={setLocationType}
              placeholder={t('locations.selectType')}
              searchPlaceholder={t('locations.searchType')}
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-400 uppercase mb-1 text-[10px] tracking-wider">
              {t('common.code')}
            </label>
            <input
              type="text"
              placeholder={t('locations.codePlaceholder')}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1 text-[10px] tracking-wider">
            {t('locations.parentLocation')}
          </label>
          <ComboBox
            options={parentOptions}
            value={parentId}
            onChange={setParentId}
            placeholder={t('locations.noParentSite')}
            searchPlaceholder={t('locations.searchParentLocation')}
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1 text-[10px] tracking-wider">
            {locationType === 'rack'
              ? t('locations.rackHeight')
              : `${t('locations.limitCap')} (${t('locations.itemsUnits')})`}
          </label>
          <input
            type="number"
            min={0}
            max={locationType === 'rack' ? 54 : 10000}
            value={capacityTotal}
            onChange={(e) => setCapacityTotal(Number(e.target.value))}
            className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-foreground focus:outline-none focus:border-emerald-500 font-mono"
          />
          <span className="text-[10px] text-slate-400 mt-1 block">
            {locationType === 'rack'
              ? t('locations.rackHeightHelp')
              : `0 = ${t('locations.unlimitedCap')} • ${t('locations.unlimitedCapHelp')}`}
          </span>
        </div>
      </form>
    </Modal>
  );
};
