import React, { useState, useEffect } from 'react';
import { Asset, Location } from '../types';
import { api, request } from '../lib/api';
import { Server, Layers, AlertCircle, Bookmark } from 'lucide-react';
import { Modal } from './common/Modal';
import { UnmountedAssetSelector } from './asset/UnmountedAssetSelector';
import { MountRackPositionSection } from './location/MountRackPositionSection';
import { MountReserveSection } from './location/MountReserveSection';
import { ComboBox, ComboBoxOption } from './common/ComboBox';
import { useI18n } from '../i18n/useI18n';

interface MountAssetModalProps {
  initialAsset?: Asset | null;
  targetRack?: Location | null;
  initialUSlot?: number;
  initialFace?: 'front' | 'rear' | 'both' | 'zero_u_left' | 'zero_u_right';
  initialMode?: 'mount' | 'reserve';
  locationsList: Location[];
  departmentId?: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const MountAssetModal: React.FC<MountAssetModalProps> = ({
  initialAsset,
  targetRack,
  initialUSlot,
  initialFace = 'front',
  initialMode = 'mount',
  locationsList,
  departmentId,
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const [mode, setMode] = useState<'mount' | 'reserve'>(initialMode);
  const [selectedAssetId, setSelectedAssetId] = useState<string>(initialAsset?.id || '');
  const [availableAssets, setAvailableAssets] = useState<Asset[]>([]);
  const [selectedRackId, setSelectedRackId] = useState<string>(targetRack?.id || '');
  const [uStart, setUStart] = useState<number>(initialUSlot || 1);
  const [reserveHeight, setReserveHeight] = useState<number>(1);
  const [rackFace, setRackFace] = useState<'front' | 'rear' | 'both' | 'zero_u_left' | 'zero_u_right'>(initialFace);
  const [isFullDepth, setIsFullDepth] = useState<boolean>(true);
  const [assignedProject, setAssignedProject] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const racks = locationsList.filter((l) => l.location_type === 'rack');
  const currentRack = racks.find((r) => r.id === selectedRackId) || targetRack;
  const maxU = currentRack?.capacity_total || 42;

  const isZeroU = rackFace === 'zero_u_left' || rackFace === 'zero_u_right';

  const rackFaceOptions: ComboBoxOption[] = [
    { value: 'front', label: t('locations.frontFace') },
    { value: 'rear', label: t('locations.rearFace') },
    { value: 'both', label: `${t('locations.fullDepth')} (${t('locations.frontFace')} & ${t('locations.rearFace')})` },
    { value: 'zero_u_left', label: t('locations.zeroULeft') },
    { value: 'zero_u_right', label: t('locations.zeroURight') },
  ];

  const rackOptions: ComboBoxOption[] = racks.map((r) => ({
    value: r.id,
    label: `${r.name} (${r.capacity_total || 42}U)`,
    sublabel: r.name_path || undefined,
  }));

  useEffect(() => {
    if (mode === 'mount') {
      const fetchAssets = async () => {
        try {
          const res = await request<Asset[]>('/api/v1/assets');
          const rackDept = targetRack?.department_id || currentRack?.department_id || departmentId;
          const inStock = (res || []).filter(
            (a) =>
              (a.status === 'in_stock' || a.id === initialAsset?.id) &&
              (!rackDept || a.department_id === rackDept)
          );
          setAvailableAssets(inStock);
          if (!selectedAssetId && inStock.length > 0) {
            setSelectedAssetId(inStock[0].id);
          }
        } catch (err) {
          console.error('Failed to load in-stock assets:', err);
        }
      };
      fetchAssets();
    }
  }, [initialAsset, mode, selectedAssetId, targetRack, currentRack?.department_id, departmentId]);

  const selectedAsset =
    initialAsset && initialAsset.id === selectedAssetId
      ? initialAsset
      : availableAssets.find((a) => a.id === selectedAssetId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRackId) {
      setErrorMsg(t('locations.deleteError'));
      return;
    }

    if (mode === 'mount' && !selectedAssetId) {
      setErrorMsg(t('locations.unmountError'));
      return;
    }

    if (mode === 'reserve' && !assignedProject.trim()) {
      setErrorMsg(t('locations.assignedProjectPlaceholder'));
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);

    try {
      if (mode === 'reserve') {
        await api.reserveRackSlot({
          rack_location_id: selectedRackId,
          rack_unit_start: Number(uStart),
          rack_unit_height: Number(reserveHeight),
          rack_face: rackFace,
          is_full_depth: isFullDepth,
          assigned_project: assignedProject.trim(),
          notes: notes.trim() || undefined,
        });
      } else {
        await api.mountAsset(selectedAssetId, {
          rack_location_id: selectedRackId,
          rack_unit_start: Number(uStart),
          rack_face: rackFace,
          is_full_depth: isFullDepth,
        });
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const footerContent = (
    <div className="flex items-center justify-end space-x-3">
      <button
        type="button"
        onClick={onClose}
        className="px-4 py-2 rounded-xl text-xs font-semibold text-foreground bg-surface-elevated hover:bg-surface border border-border transition"
      >
        {t('common.cancel')}
      </button>
      <button
        type="button"
        onClick={handleSubmit}
        disabled={isSubmitting || !selectedRackId || (mode === 'mount' && !selectedAssetId)}
        className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white shadow-lg shadow-emerald-900/20 transition flex items-center gap-1.5"
      >
        {mode === 'reserve' ? <Bookmark className="w-3.5 h-3.5" /> : <Layers className="w-3.5 h-3.5" />}
        {isSubmitting
          ? t('common.loading')
          : mode === 'reserve'
          ? t('locations.reserveSlot')
          : t('locations.mountDevice')}
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={mode === 'reserve' ? t('locations.reserveSlotTitle') : t('locations.mountDevice')}
      subtitle={t('locations.subtitle')}
      icon={mode === 'reserve' ? <Bookmark className="w-5 h-5 text-amber-400" /> : <Server className="w-5 h-5 text-emerald-400" />}
      maxWidth="lg"
      footer={footerContent}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <MountReserveSection
          mode={mode}
          onModeChange={setMode}
          assignedProject={assignedProject}
          onAssignedProjectChange={setAssignedProject}
          notes={notes}
          onNotesChange={setNotes}
        />

        {errorMsg && (
          <div className="bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs p-3 rounded-xl flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {mode === 'mount' && (
          <UnmountedAssetSelector
            initialAsset={initialAsset}
            availableAssets={availableAssets}
            selectedAssetId={selectedAssetId}
            onSelectAssetId={setSelectedAssetId}
          />
        )}

        {/* Target Rack */}
        <div>
          <label className="text-xs font-semibold text-slate-400 block mb-1.5">{t('locations.rack')}</label>
          <ComboBox
            options={rackOptions}
            value={selectedRackId}
            onChange={setSelectedRackId}
            placeholder={t('locations.searchLocations')}
          />
        </div>

        {/* U Position, Height & Face */}
        <MountRackPositionSection
          isZeroU={isZeroU}
          maxU={maxU}
          uStart={uStart}
          setUStart={setUStart}
          mode={mode}
          reserveHeight={reserveHeight}
          setReserveHeight={setReserveHeight}
          selectedAsset={selectedAsset}
          rackFaceOptions={rackFaceOptions}
          rackFace={rackFace}
          setRackFace={setRackFace}
          isFullDepth={isFullDepth}
          setIsFullDepth={setIsFullDepth}
        />
      </form>
    </Modal>
  );
};
