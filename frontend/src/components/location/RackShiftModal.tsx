import React, { useState, useMemo } from 'react';
import { Asset, Location } from '../../types';
import { api } from '../../lib/api';
import { useI18n } from '../../i18n/useI18n';
import { Modal } from '../common/Modal';
import { MoveVertical, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

interface RackShiftModalProps {
  asset: Asset | null;
  rack: Location | null;
  rackAssets: Asset[];
  onClose: () => void;
  onSuccess: () => void;
}

export const RackShiftModal: React.FC<RackShiftModalProps> = ({
  asset,
  rack,
  rackAssets,
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const maxCapacity = rack?.capacity_total || 42;

  const [targetU, setTargetU] = useState<number>(asset?.rack_unit_start || 1);
  const [uHeight, setUHeight] = useState<number>(asset?.rack_unit_height || 1);
  const [rackFace, setRackFace] = useState<'front' | 'rear' | 'both'>(
    (asset?.rack_face as any) || 'front'
  );
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const targetEndU = targetU + uHeight - 1;
  const isOutOfBounds = targetU < 1 || targetEndU > maxCapacity;

  const conflictingAsset = useMemo(() => {
    if (!asset || isOutOfBounds) return null;
    return (
      rackAssets.find((a) => {
        if (a.id === asset.id || a.rack_unit_start === undefined) return false;
        const aStart = a.rack_unit_start;
        const aEnd = aStart + (a.rack_unit_height || 1) - 1;
        const faceOverlap = a.rack_face === 'both' || rackFace === 'both' || a.rack_face === rackFace;
        const uOverlap = Math.max(targetU, aStart) <= Math.min(targetEndU, aEnd);
        return faceOverlap && uOverlap;
      }) || null
    );
  }, [asset, rackAssets, targetU, uHeight, rackFace, isOutOfBounds, targetEndU]);

  if (!asset || !rack) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isOutOfBounds) {
      setErrorMsg(t('locations.slotCollisionAlert'));
      return;
    }
    if (conflictingAsset) {
      setErrorMsg(t('locations.slotCollisionAlert'));
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg('');
      await api.shiftAssetInRack(asset.id, {
        rack_unit_start: targetU,
        rack_unit_height: uHeight,
        rack_face: rackFace,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to shift asset position');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={t('locations.shiftUTitle')}
      subtitle={`${rack.name} • ${asset.manufacturer} ${asset.model_name}`}
      icon={<MoveVertical className="w-5 h-5 text-emerald-400" />}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        {errorMsg && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Current vs Target Preview */}
        <div className="bg-surface-elevated p-3 rounded-xl border border-border flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-mono">Current</span>
            <span className="text-xs font-bold text-foreground">
              U{asset.rack_unit_start || 1} ({asset.rack_face})
            </span>
          </div>
          <ArrowRight className="w-4 h-4 text-emerald-400" />
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block uppercase font-mono">Target</span>
            <span className="text-xs font-bold text-emerald-400">
              {uHeight > 1 ? `U${targetU}-${targetEndU}` : `U${targetU}`} ({rackFace})
            </span>
          </div>
        </div>

        {/* Target U & U-Height */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              {t('locations.targetU')} (1 - {maxCapacity})
            </label>
            <input
              type="number"
              min={1}
              max={maxCapacity - uHeight + 1}
              value={targetU}
              onChange={(e) => setTargetU(parseInt(e.target.value, 10) || 1)}
              className="w-full px-3 py-2 bg-surface-elevated border border-border rounded-lg text-foreground text-xs focus:outline-none focus:border-emerald-500 font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              {t('locations.uHeight')}
            </label>
            <input
              type="number"
              min={1}
              max={8}
              value={uHeight}
              onChange={(e) => setUHeight(parseInt(e.target.value, 10) || 1)}
              className="w-full px-3 py-2 bg-surface-elevated border border-border rounded-lg text-foreground text-xs focus:outline-none focus:border-emerald-500 font-mono"
              required
            />
          </div>
        </div>

        {/* Rack Face */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            {t('locations.face')}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['front', 'rear', 'both'] as const).map((face) => (
              <button
                key={face}
                type="button"
                onClick={() => setRackFace(face)}
                className={`py-1.5 text-xs font-medium rounded-lg border transition-all ${
                  rackFace === face
                    ? 'bg-emerald-600/20 border-emerald-500 text-emerald-400 font-semibold shadow-sm'
                    : 'bg-surface-elevated border-border text-slate-400 hover:text-foreground'
                }`}
              >
                {face === 'both' ? t('locations.bothFaces') : face === 'rear' ? t('locations.rearFace') : t('locations.frontFace')}
              </button>
            ))}
          </div>
        </div>

        {/* Real-time Collision Indicator */}
        <div className="pt-1">
          {isOutOfBounds ? (
            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>Slot U{targetU + uHeight - 1} exceeds rack capacity ({maxCapacity}U).</span>
            </div>
          ) : conflictingAsset ? (
            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>
                Collision with <strong>{conflictingAsset.manufacturer} {conflictingAsset.model_name}</strong> at U{conflictingAsset.rack_unit_start}.
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{t('locations.slotValid')}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-surface-elevated text-slate-300 border border-border hover:text-foreground transition-all"
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !!conflictingAsset || isOutOfBounds}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white shadow-md transition-all"
          >
            {isSubmitting ? t('common.loading') : t('locations.shiftU')}
          </button>
        </div>
      </form>
    </Modal>
  );
};
