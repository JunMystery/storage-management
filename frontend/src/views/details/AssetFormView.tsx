import React, { useState, useEffect } from 'react';
import { Server, Check, AlertCircle } from 'lucide-react';
import { Asset, Location, Category } from '../../types';
import { api } from '../../lib/api';
import { categoryApi } from '../../lib/categoryApi';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { AssetIdentitySection } from '../../components/asset/AssetIdentitySection';
import { AssetNetworkSpecSection } from '../../components/asset/AssetNetworkSpecSection';
import { useAuth } from '../../context/AuthContext';
import { useDepartment } from '../../context/DepartmentContext';

interface AssetFormViewProps {
  initialAsset?: Asset | null;
  locationsList: Location[];
  categoriesList?: Category[];
  onBack: () => void;
  onSuccess: () => void;
}

export const AssetFormView: React.FC<AssetFormViewProps> = ({
  initialAsset,
  locationsList,
  categoriesList,
  onBack,
  onSuccess,
}) => {
  const { user } = useAuth();
  const { currentDepartmentId } = useDepartment();
  const isEdit = !!initialAsset;
  const canEditSerial = user?.role === 'admin' || user?.role === 'manager';
  const isModelLocked = !!initialAsset?.item_id;

  const [categories, setCategories] = useState<Category[]>(categoriesList || []);
  const [categoryId, setCategoryId] = useState(initialAsset?.category_id || '');
  const [departmentId, setDepartmentId] = useState(initialAsset?.department_id || currentDepartmentId || '');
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
    if (!categoriesList || categoriesList.length === 0) {
      categoryApi.listFlat().then((res) => setCategories(res || [])).catch(() => {});
    }
  }, [categoriesList]);

  useEffect(() => {
    if (initialAsset) {
      setCategoryId(initialAsset.category_id || '');
      setDepartmentId(initialAsset.department_id || currentDepartmentId || '');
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
      category_id: categoryId || undefined,
      department_id: departmentId || undefined,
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
      onBack();
    } catch (err: any) {
      setError(err.message || 'Failed to save asset device');
    } finally {
      setSubmitting(false);
    }
  };

  const badge = (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
      <Server className="w-3.5 h-3.5" />
      {isEdit ? `Editing: ${initialAsset?.asset_tag}` : 'New Hardware Registration'}
    </span>
  );

  return (
    <div className="space-y-4 animate-view-fade max-w-5xl mx-auto">
      <ViewHeaderBreadcrumbs
        onBack={onBack}
        backLabel="Back to Assets"
        breadcrumbs={[
          { label: 'Hardware Assets', onClick: onBack },
          { label: isEdit ? initialAsset?.asset_tag || 'Edit Asset' : 'Register New Device', isCurrent: true },
        ]}
        badge={badge}
        actions={
          <div className="flex items-center space-x-2.5">
            <button
              type="button"
              onClick={onBack}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-900/20 transition disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              {submitting ? 'Saving...' : isEdit ? 'Update Hardware' : 'Register Hardware'}
            </button>
          </div>
        }
      />

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Section 1: Device Identity & Physical Specs */}
        <div className="bg-surface border border-border rounded-xl p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-center space-x-2 border-b border-border pb-2.5">
            <Server className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-white">Device Identity & Physical Form Factor</h2>
          </div>

          <div className="text-xs space-y-3">
            <AssetIdentitySection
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
              categoryId={categoryId}
              setCategoryId={setCategoryId}
              categoriesList={categories}
              formFactorU={formFactorU}
              setFormFactorU={setFormFactorU}
              powerWatts={powerWatts}
              setPowerWatts={setPowerWatts}
              locationId={locationId}
              setLocationId={setLocationId}
              locationsList={locationsList}
              departmentId={departmentId}
              setDepartmentId={setDepartmentId}
              canEditSerial={canEditSerial}
              isModelLocked={isModelLocked}
            />
          </div>
        </div>

        {/* Section 2: Network Interfaces & Configuration */}
        <div className="bg-surface border border-border rounded-xl p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-center space-x-2 border-b border-border pb-2.5">
            <h2 className="text-sm font-semibold text-white">Network Specifications & Configuration Notes</h2>
          </div>

          <div className="text-xs space-y-3">
            <AssetNetworkSpecSection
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
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex justify-end gap-3 pt-3 border-t border-border">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-900/20 transition disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            {submitting ? 'Saving...' : isEdit ? 'Update Hardware Device' : 'Register Hardware Device'}
          </button>
        </div>
      </form>
    </div>
  );
};
