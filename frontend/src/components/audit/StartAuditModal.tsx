import React from 'react';
import { AlertCircle, ClipboardCheck } from 'lucide-react';
import { Location, Category, User } from '../../types';
import { Modal } from '../common/Modal';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { AuditAssigneeSelector } from './AuditAssigneeSelector';
import { useI18n } from '../../i18n/useI18n';

interface StartAuditModalProps {
  isOpen: boolean;
  locations: Location[];
  categories: Category[];
  users: User[];
  scopeType: 'all' | 'category' | 'zone' | 'custom';
  scopeCategoryId: string;
  targetLocationId: string;
  isBlind: boolean;
  notes: string;
  assignedUserIds: string[];
  isStarting: boolean;
  modalError: string | null;
  onScopeTypeChange: (scope: 'all' | 'category' | 'zone' | 'custom') => void;
  onScopeCategoryIdChange: (id: string) => void;
  onTargetLocationChange: (id: string) => void;
  onIsBlindChange: (isBlind: boolean) => void;
  onNotesChange: (notes: string) => void;
  onAssignedUserIdsChange: (ids: string[]) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const StartAuditModal: React.FC<StartAuditModalProps> = ({
  isOpen,
  locations,
  categories,
  users,
  scopeType,
  scopeCategoryId,
  targetLocationId,
  isBlind,
  notes,
  assignedUserIds,
  isStarting,
  modalError,
  onScopeTypeChange,
  onScopeCategoryIdChange,
  onTargetLocationChange,
  onIsBlindChange,
  onNotesChange,
  onAssignedUserIdsChange,
  onClose,
  onSubmit,
}) => {

  const { t } = useI18n();

  const locationOptions: ComboBoxOption[] = locations.map((loc) => ({
    value: loc.id,
    label: `${loc.name_path || loc.name} (${loc.location_type})`,
    sublabel: loc.code ? `Identifier: ${loc.code}` : undefined,
  }));

  const categoryOptions: ComboBoxOption[] = categories.map((cat) => ({
    value: cat.id,
    label: cat.name,
    sublabel: cat.code ? `Code: ${cat.code}` : undefined,
  }));

  const scopes: Array<{ value: 'all' | 'category' | 'zone' | 'custom'; label: string }> = [
    { value: 'all', label: t('audits.scopeAll') },
    { value: 'category', label: t('audits.scopeCategory') },
    { value: 'zone', label: t('audits.scopeZone') },
    { value: 'custom', label: t('audits.scopeCustom') },
  ];

  const footerContent = (
    <div className="flex justify-end space-x-3">
      <button
        type="button"
        onClick={onClose}
        className="px-4 py-2 rounded-xl text-xs font-medium text-foreground bg-surface-elevated hover:bg-surface border border-border transition"
      >
        {t('common.cancel')}
      </button>
      <button
        type="button"
        onClick={onSubmit}
        disabled={isStarting}
        className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition"
      >
        {isStarting ? t('common.loading') : t('audits.startCount')}
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('audits.title')}
      subtitle={t('audits.subtitle')}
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
          <label className="block text-xs font-semibold text-slate-400 mb-1.5">{t('audits.scope')}</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {scopes.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => onScopeTypeChange(s.value)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border text-center transition ${
                  scopeType === s.value
                    ? 'bg-emerald-600/20 border-emerald-500 text-emerald-400'
                    : 'bg-surface-elevated border-border text-slate-400 hover:text-foreground'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {scopeType === 'category' && (
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">{t('audits.selectCategory')} *</label>
            <ComboBox
              options={categoryOptions}
              value={scopeCategoryId}
              onChange={onScopeCategoryIdChange}
              placeholder={t('audits.selectCategory')}
              searchPlaceholder={t('audits.selectCategory')}
            />
          </div>
        )}

        {(scopeType === 'zone' || scopeType === 'custom') && (
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              {scopeType === 'zone' ? `${t('audits.selectZone')} *` : t('audits.targetLocation')}
            </label>
            <ComboBox
              options={locationOptions}
              value={targetLocationId}
              onChange={onTargetLocationChange}
              placeholder={t('locations.searchLocations')}
              searchPlaceholder={t('locations.searchLocations')}
            />
          </div>
        )}

        <label className="flex items-start space-x-2.5 p-3 rounded-xl bg-surface-elevated border border-border cursor-pointer hover:border-emerald-500/50 transition">
          <input
            type="checkbox"
            checked={isBlind}
            onChange={(e) => onIsBlindChange(e.target.checked)}
            className="mt-0.5 rounded border-border text-emerald-500 focus:ring-emerald-500"
          />
          <div>
            <span className="block text-xs font-semibold text-foreground">{t('audits.blindAudit')}</span>
            <span className="block text-[11px] text-slate-400 mt-0.5">{t('audits.blindAuditDesc')}</span>
          </div>
        </label>

        <AuditAssigneeSelector
          users={users}
          selectedUserIds={assignedUserIds}
          onChange={onAssignedUserIdsChange}
          disabled={isStarting}
        />

        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">{t('common.notes')}</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder={t('audits.auditNamePlaceholder')}
            className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </form>
    </Modal>
  );
};
