import React from 'react';
import { Location, Category } from '../../types';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';
import { useDepartment } from '../../context/DepartmentContext';

interface AssetIdentityFieldsProps {
  assetTag: string;
  setAssetTag: (v: string) => void;
  serialNumber: string;
  setSerialNumber: (v: string) => void;
  manufacturer: string;
  setManufacturer: (v: string) => void;
  modelName: string;
  setModelName: (v: string) => void;
  deviceType: string;
  setDeviceType: (v: string) => void;
  categoryId?: string;
  setCategoryId?: (v: string) => void;
  categoriesList?: Category[];
  formFactorU: number;
  setFormFactorU: (v: number) => void;
  powerWatts: number;
  setPowerWatts: (v: number) => void;
  locationId: string;
  setLocationId: (v: string) => void;
  locationsList: Location[];
  departmentId?: string;
  setDepartmentId?: (v: string) => void;
  canEditSerial?: boolean;
  isModelLocked?: boolean;
}

const DEVICE_TYPE_OPTIONS: ComboBoxOption[] = [
  { value: 'server', label: 'Server' },
  { value: 'switch', label: 'Switch' },
  { value: 'router', label: 'Router' },
  { value: 'firewall', label: 'Firewall' },
  { value: 'storage', label: 'Storage Array' },
  { value: 'pdu', label: 'PDU' },
  { value: 'patch_panel', label: 'Patch Panel' },
  { value: 'other', label: 'Other' },
];

export const AssetIdentityFields: React.FC<AssetIdentityFieldsProps> = ({
  assetTag,
  setAssetTag,
  serialNumber,
  setSerialNumber,
  manufacturer,
  setManufacturer,
  modelName,
  setModelName,
  deviceType,
  setDeviceType,
  categoryId,
  setCategoryId,
  categoriesList,
  formFactorU,
  setFormFactorU,
  powerWatts,
  setPowerWatts,
  locationId,
  setLocationId,
  locationsList,
  departmentId,
  setDepartmentId,
  canEditSerial = true,
  isModelLocked = false,
}) => {
  const { t } = useI18n();
  const { departments } = useDepartment();

  const deptOptions: ComboBoxOption[] = [
    { value: '', label: `(${t('common.selectOption')})` },
    ...departments.map((d) => ({
      value: d.id,
      label: d.name,
      sublabel: d.code,
    })),
  ];

  const categoryOptions: ComboBoxOption[] = [
    { value: '', label: `(${t('common.selectOption')})` },
    ...(categoriesList || []).map((cat) => ({
      value: cat.id,
      label: cat.name_path,
      sublabel: `Code: ${cat.code}`,
    })),
  ];

  const locationOptions: ComboBoxOption[] = [
    { value: '', label: '(Unassigned Storage)' },
    ...locationsList.map((loc) => ({
      value: loc.id,
      label: `${loc.name_path || loc.name} (${loc.location_type})`,
      sublabel: loc.code ? `Code: ${loc.code}` : undefined,
    })),
  ];

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1 flex items-center justify-between">
            <span>{t('assets.assetTag')} *</span>
            {!canEditSerial && <span className="text-[10px] text-amber-400 font-normal lowercase">(admin/manager only)</span>}
          </label>
          <input
            type="text"
            required
            disabled={!canEditSerial}
            placeholder="e.g. SRV-001"
            value={assetTag}
            onChange={(e) => setAssetTag(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1 flex items-center justify-between">
            <span>{t('assets.serialNumber')} *</span>
            {!canEditSerial && <span className="text-[10px] text-amber-400 font-normal lowercase">(admin/manager only)</span>}
          </label>
          <input
            type="text"
            required
            disabled={!canEditSerial}
            placeholder="e.g. SN-Dell98765"
            value={serialNumber}
            onChange={(e) => setSerialNumber(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1 flex items-center justify-between">
            <span>{t('assets.manufacturer')} *</span>
            {isModelLocked && <span className="text-[10px] text-sky-400 font-normal lowercase">(model blueprint)</span>}
          </label>
          <input
            type="text"
            required
            disabled={isModelLocked}
            placeholder="e.g. Dell, Cisco, HPE"
            value={manufacturer}
            onChange={(e) => setManufacturer(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1 flex items-center justify-between">
            <span>{t('assets.model')} *</span>
            {isModelLocked && <span className="text-[10px] text-sky-400 font-normal lowercase">(model blueprint)</span>}
          </label>
          <input
            type="text"
            required
            disabled={isModelLocked}
            placeholder="e.g. PowerEdge R750"
            value={modelName}
            onChange={(e) => setModelName(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">
            {t('assets.category')}
          </label>
          <ComboBox
            options={categoryOptions}
            value={categoryId || ''}
            onChange={(catId) => {
              if (setCategoryId) setCategoryId(catId);
              const found = (categoriesList || []).find((c) => c.id === catId);
              if (found) {
                const code = found.code.toUpperCase();
                if (code.includes('SW')) setDeviceType('switch');
                else if (code.includes('RT')) setDeviceType('router');
                else if (code.includes('SRV')) setDeviceType('server');
                else if (code.includes('STR')) setDeviceType('storage');
                else if (code.includes('PWR') || code.includes('PDU')) setDeviceType('pdu');
              }
            }}
            placeholder={t('assets.selectCategory')}
            searchPlaceholder={t('assets.searchCategory')}
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">
            {t('assets.deviceType')}
          </label>
          <ComboBox
            options={DEVICE_TYPE_OPTIONS}
            value={deviceType}
            onChange={setDeviceType}
            placeholder={t('assets.deviceType')}
            searchPlaceholder={t('assets.searchType')}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">
            {t('assets.formFactor')} (U)
          </label>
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
          <label className="block font-semibold text-slate-400 uppercase mb-1">
            {t('assets.powerWatts')}
          </label>
          <input
            type="number"
            min={0}
            step={10}
            value={powerWatts}
            onChange={(e) => setPowerWatts(Number(e.target.value))}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div>
        <label className="block font-semibold text-slate-400 uppercase mb-1">{t('assets.location')}</label>
        <ComboBox
          options={locationOptions}
          value={locationId}
          onChange={setLocationId}
          placeholder={t('assets.unassignedStorage')}
          searchPlaceholder={t('assets.searchLocationOrRack')}
        />
      </div>

      {setDepartmentId && (
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">{t('department.title')}</label>
          <ComboBox
            options={deptOptions}
            value={departmentId || ''}
            onChange={setDepartmentId}
            placeholder={t('department.selectDepartment')}
            searchPlaceholder={t('department.searchPlaceholder')}
          />
        </div>
      )}
    </>
  );
};
