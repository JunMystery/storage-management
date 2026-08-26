import React from 'react';
import { AlertCircle, ClipboardCheck } from 'lucide-react';
import { Location } from '../../types';
import { Modal } from '../common/Modal';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';

interface StartAuditModalProps {
  isOpen: boolean;
  locations: Location[];
  targetLocationId: string;
  notes: string;
  isStarting: boolean;
  modalError: string | null;
  onTargetLocationChange: (id: string) => void;
  onNotesChange: (notes: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const StartAuditModal: React.FC<StartAuditModalProps> = ({
  isOpen,
  locations,
  targetLocationId,
  notes,
  isStarting,
  modalError,
  onTargetLocationChange,
  onNotesChange,
  onClose,
  onSubmit,
}) => {
  const locationOptions: ComboBoxOption[] = locations.map((loc) => ({
    value: loc.id,
    label: `${loc.name_path || loc.name} (${loc.location_type})`,
    sublabel: loc.code ? `Identifier: ${loc.code}` : undefined,
  }));

  const footerContent = (
    <div className="flex justify-end space-x-3">
      <button
        type="button"
        onClick={onClose}
        className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 transition"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onSubmit}
        disabled={isStarting}
        className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition"
      >
        {isStarting ? 'Starting...' : 'Start Audit'}
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Start New Cycle Count"
      subtitle="Initiate physical equipment audit and reconciliation"
      icon={<ClipboardCheck className="w-5 h-5 text-emerald-400" />}
      maxWidth="md"
      footer={footerContent}
    >
      <form onSubmit={onSubmit} className="space-y-4 text-xs">
        {modalError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{modalError}</span>
          </div>
        )}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Target Location / Room *</label>
          <ComboBox
            options={locationOptions}
            value={targetLocationId}
            onChange={onTargetLocationChange}
            placeholder="Select target location or room..."
            searchPlaceholder="Search facility, room, or rack..."
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Audit Notes</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder="e.g. Q3 Physical Floor Audit"
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
          />
        </div>
      </form>
    </Modal>
  );
};
