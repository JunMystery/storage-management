import React from 'react';
import { Location } from '../../types';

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
  formFactorU: number;
  setFormFactorU: (v: number) => void;
  powerWatts: number;
  setPowerWatts: (v: number) => void;
  locationId: string;
  setLocationId: (v: string) => void;
  locationsList: Location[];
}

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
  formFactorU,
  setFormFactorU,
  powerWatts,
  setPowerWatts,
  locationId,
  setLocationId,
  locationsList,
}) => {
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">Asset Tag *</label>
          <input
            type="text"
            required
            placeholder="e.g. SRV-001"
            value={assetTag}
            onChange={(e) => setAssetTag(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">Serial Number *</label>
          <input
            type="text"
            required
            placeholder="e.g. SN-Dell98765"
            value={serialNumber}
            onChange={(e) => setSerialNumber(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">Manufacturer *</label>
          <input
            type="text"
            required
            placeholder="e.g. Dell, Cisco, HPE"
            value={manufacturer}
            onChange={(e) => setManufacturer(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">Model Name *</label>
          <input
            type="text"
            required
            placeholder="e.g. PowerEdge R750"
            value={modelName}
            onChange={(e) => setModelName(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">Device Type</label>
          <select
            value={deviceType}
            onChange={(e) => setDeviceType(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
          >
            <option value="server">Server</option>
            <option value="switch">Switch</option>
            <option value="router">Router</option>
            <option value="firewall">Firewall</option>
            <option value="storage">Storage Array</option>
            <option value="pdu">PDU</option>
            <option value="patch_panel">Patch Panel</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">Form Factor (U)</label>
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
          <label className="block font-semibold text-slate-400 uppercase mb-1">Power (Watts)</label>
          <input
            type="number"
            min={0}
            value={powerWatts}
            onChange={(e) => setPowerWatts(Number(e.target.value))}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div>
        <label className="block font-semibold text-slate-400 uppercase mb-1">Location</label>
        <select
          value={locationId}
          onChange={(e) => setLocationId(e.target.value)}
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
        >
          <option value="">(Unassigned Storage)</option>
          {locationsList.map((loc) => (
            <option key={loc.id} value={loc.id}>
              {loc.name_path || loc.name} ({loc.location_type})
            </option>
          ))}
        </select>
      </div>
    </>
  );
};
