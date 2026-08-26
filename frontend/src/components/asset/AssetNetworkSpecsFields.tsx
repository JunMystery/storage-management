import React from 'react';

interface AssetNetworkSpecsFieldsProps {
  primaryIP: string;
  setPrimaryIP: (v: string) => void;
  primaryMAC: string;
  setPrimaryMAC: (v: string) => void;
  mgmtIP: string;
  setMgmtIP: (v: string) => void;
  specsJSON: string;
  setSpecsJSON: (v: string) => void;
  notes: string;
  setNotes: (v: string) => void;
}

export const AssetNetworkSpecsFields: React.FC<AssetNetworkSpecsFieldsProps> = ({
  primaryIP,
  setPrimaryIP,
  primaryMAC,
  setPrimaryMAC,
  mgmtIP,
  setMgmtIP,
  specsJSON,
  setSpecsJSON,
  notes,
  setNotes,
}) => {
  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">Primary IP</label>
          <input
            type="text"
            placeholder="192.168.1.100"
            value={primaryIP}
            onChange={(e) => setPrimaryIP(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono text-xs"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">Primary MAC</label>
          <input
            type="text"
            placeholder="00:1A:2B:3C:4D:5E"
            value={primaryMAC}
            onChange={(e) => setPrimaryMAC(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono text-xs"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">Management IP (iDRAC/iLO)</label>
          <input
            type="text"
            placeholder="10.0.1.50"
            value={mgmtIP}
            onChange={(e) => setMgmtIP(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">Hardware Specs (JSON/Text)</label>
          <textarea
            rows={2}
            placeholder={`{"cpu": "2x Xeon 6330", "ram": "256GB", "storage": "8x 3.84TB NVMe"}`}
            value={specsJSON}
            onChange={(e) => setSpecsJSON(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono text-xs"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-400 uppercase mb-1">Notes</label>
          <textarea
            rows={2}
            placeholder="Optional hardware details or provisioning notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 text-xs"
          />
        </div>
      </div>
    </>
  );
};
