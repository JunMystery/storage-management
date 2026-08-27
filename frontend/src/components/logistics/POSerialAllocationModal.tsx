import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { DialogSectionHeader } from '../common/DialogSectionHeader';
import { DialogFooter } from '../common/DialogFooter';
import { Layers, Hash, Plus, Trash2 } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface POSerialAllocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  skuName: string;
  expectedUnits: number;
  initialSerials?: string[];
  onSaveSerials: (serials: string[]) => void;
}

export const POSerialAllocationModal: React.FC<POSerialAllocationModalProps> = ({
  isOpen,
  onClose,
  skuName,
  expectedUnits,
  initialSerials = [],
  onSaveSerials,
}) => {
  const { t } = useI18n();
  const [serials, setSerials] = useState<string[]>(() => {
    if (initialSerials.length > 0) return [...initialSerials];
    return Array.from({ length: Math.max(1, expectedUnits) }, () => '');
  });

  const handleSerialChange = (idx: number, val: string) => {
    const updated = [...serials];
    updated[idx] = val;
    setSerials(updated);
  };

  const handleAddSlot = () => {
    setSerials((prev) => [...prev, '']);
  };

  const handleRemoveSlot = (idx: number) => {
    if (serials.length <= 1) return;
    setSerials((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = () => {
    const cleaned = serials.map((s) => s.trim()).filter(Boolean);
    onSaveSerials(cleaned);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('modules.procurement.title') || 'Allocate Serial Numbers'}
      subtitle={`${skuName} • (${serials.length} Expected Units)`}
      icon={<Layers className="w-5 h-5" />}
      maxWidth="lg"
    >
      <div className="space-y-4 text-xs">
        <DialogSectionHeader
          title={t('assets.serialNumber')}
          subtitle={t('assets.subtitle')}
          icon={<Hash className="w-4 h-4" />}
          badge={
            <button
              type="button"
              onClick={handleAddSlot}
              className="flex items-center gap-1 px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-semibold active:scale-95 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('common.create')}</span>
            </button>
          }
        />

        <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
          {serials.map((sn, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 p-2.5 bg-surface-elevated/70 border border-border rounded-xl"
            >
              <span className="w-16 font-mono text-[11px] text-slate-400 font-bold">
                Unit #{idx + 1}
              </span>
              <input
                type="text"
                value={sn}
                onChange={(e) => handleSerialChange(idx, e.target.value)}
                placeholder={`Enter Serial Number (e.g. SN-${idx + 1001})`}
                className="flex-1 bg-surface border border-border focus:border-emerald-500 rounded-lg px-3 py-1.5 text-xs font-mono text-foreground focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleRemoveSlot(idx)}
                disabled={serials.length <= 1}
                className="p-1 text-slate-400 hover:text-rose-400 disabled:opacity-30 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <DialogFooter
          onCancel={onClose}
          onSubmit={handleSave}
          cancelLabel={t('common.cancel')}
          submitLabel={t('common.save')}
          submitDisabled={serials.every((s) => !s.trim())}
        />
      </div>
    </Modal>
  );
};
