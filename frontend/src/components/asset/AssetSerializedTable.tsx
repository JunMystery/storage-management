import React from 'react';
import { Asset } from '../../types';
import { usePagination } from '../../hooks/usePagination';
import { Pagination } from '../common/Pagination';
import { Edit2, Trash2 } from 'lucide-react';

interface AssetSerializedTableProps {
  assets: Asset[];
  isLoading: boolean;
  onOpenMount: (asset: Asset) => void;
  onOpenRelocate: (asset: Asset) => void;
  onEditAsset: (asset: Asset) => void;
  onDeleteAsset: (id: string, tag: string) => void;
  onInspectAsset: (asset: Asset) => void;
}

export const AssetSerializedTable: React.FC<AssetSerializedTableProps> = ({
  assets,
  isLoading,
  onOpenMount,
  onOpenRelocate,
  onEditAsset,
  onDeleteAsset,
  onInspectAsset,
}) => {
  const {
    paginatedItems,
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    pageSize,
    goToPage,
    setPageSize,
  } = usePagination(assets, { initialPageSize: 20 });

  return (
    <div>
      <table className="w-full text-left text-xs">
        <thead className="bg-surface-elevated text-slate-400 font-semibold border-b border-border uppercase tracking-wider">
          <tr>
            <th className="py-3 px-4">Asset Tag</th>
            <th className="py-3 px-4">Model & Make</th>
            <th className="py-3 px-4">Type / Height</th>
            <th className="py-3 px-4">Placement / Position</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {isLoading ? (
            <tr>
              <td colSpan={6} className="py-8 text-center text-slate-400">
                Loading assets...
              </td>
            </tr>
          ) : totalItems === 0 ? (
            <tr>
              <td colSpan={6} className="py-8 text-center text-slate-400">
                No assets matching query.
              </td>
            </tr>
          ) : (
            paginatedItems.map((asset) => (
              <tr
                key={asset.id}
                onClick={() => onInspectAsset(asset)}
                className="hover:bg-surface-elevated/80 transition-colors group cursor-pointer"
                title="Click row to view detailed asset profile"
              >
                <td className="py-3.5 px-4 font-mono font-bold text-emerald-400 group-hover:underline">
                  {asset.asset_tag}
                </td>
                <td className="py-3.5 px-4">
                  <span className="font-semibold text-white block">
                    {asset.manufacturer} {asset.model_name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">SN: {asset.serial_number}</span>
                </td>
                <td className="py-3.5 px-4 text-slate-300 capitalize">
                  {asset.device_type} ({asset.form_factor_u}U)
                </td>
                <td className="py-3.5 px-4 text-slate-300">
                  {asset.rack_unit_start ? (
                    <span className="font-mono text-emerald-400 font-semibold">
                      U{asset.rack_unit_start} ({asset.rack_face})
                    </span>
                  ) : (
                    <span className="text-slate-500 italic">Unmounted / On Shelf</span>
                  )}
                </td>
                <td className="py-3.5 px-4">
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    {asset.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right space-x-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenMount(asset);
                    }}
                    title="Mount into Rack"
                    className="px-2 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded text-[10px] font-semibold transition"
                  >
                    Mount
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenRelocate(asset);
                    }}
                    title="Move to Shelf/Room"
                    className="px-2 py-1 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/30 rounded text-[10px] font-semibold transition"
                  >
                    Move
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditAsset(asset);
                    }}
                    title="Edit Asset"
                    className="p-1 text-slate-400 hover:text-sky-400 transition"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteAsset(asset.id, asset.asset_tag);
                    }}
                    title="Delete Device"
                    className="p-1 text-slate-400 hover:text-rose-400 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        pageSize={pageSize}
        onPageChange={goToPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
};
