import React from 'react';
import { Server, Bookmark } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

interface MountReserveSectionProps {
  mode: 'mount' | 'reserve';
  onModeChange: (mode: 'mount' | 'reserve') => void;
  assignedProject: string;
  onAssignedProjectChange: (val: string) => void;
  notes: string;
  onNotesChange: (val: string) => void;
}

export const MountReserveSection: React.FC<MountReserveSectionProps> = ({
  mode,
  onModeChange,
  assignedProject,
  onAssignedProjectChange,
  notes,
  onNotesChange,
}) => {
  const { t } = useI18n();

  return (
    <>
      <div className="flex rounded-xl bg-surface-elevated p-1 border border-border">
        <button
          type="button"
          onClick={() => onModeChange('mount')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-1.5 ${
            mode === 'mount'
              ? 'bg-surface text-foreground shadow border border-border/80'
              : 'text-slate-400 hover:text-foreground'
          }`}
        >
          <Server className="w-3.5 h-3.5" />
          {t('locations.mountDevice')}
        </button>
        <button
          type="button"
          onClick={() => onModeChange('reserve')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-1.5 ${
            mode === 'reserve'
              ? 'bg-surface text-amber-400 shadow border border-amber-500/30'
              : 'text-slate-400 hover:text-foreground'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          {t('locations.reserveSlot')}
        </button>
      </div>

      {mode === 'reserve' && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-3">
          <div>
            <label className="text-xs font-semibold text-amber-300 block mb-1">
              {t('locations.assignedProject')} *
            </label>
            <input
              type="text"
              value={assignedProject}
              onChange={(e) => onAssignedProjectChange(e.target.value)}
              placeholder={t('locations.assignedProjectPlaceholder')}
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">
              {t('common.notes')}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => onNotesChange(e.target.value)}
              placeholder={t('assets.mountNotesPlaceholder')}
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      )}
    </>
  );
};
