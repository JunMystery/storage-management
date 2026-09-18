import React from 'react';
import { ComboBox } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';

interface AuditShareLinkFormProps {
  tokenType: string;
  onTokenTypeChange: (val: string) => void;
  durationHours: string;
  onDurationHoursChange: (val: string) => void;
  users: { value: string; label: string }[];
  assignedUserId: string;
  onAssignedUserIdChange: (val: string) => void;
  workerName: string;
  onWorkerNameChange: (val: string) => void;
  creating: boolean;
  onCreate: () => void;
}

export const AuditShareLinkForm: React.FC<AuditShareLinkFormProps> = ({
  tokenType,
  onTokenTypeChange,
  durationHours,
  onDurationHoursChange,
  users,
  assignedUserId,
  onAssignedUserIdChange,
  workerName,
  onWorkerNameChange,
  creating,
  onCreate,
}) => {
  const { t } = useI18n();

  return (
    <div className="p-4 bg-surface-elevated rounded-xl border border-border space-y-3">
      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
        {t('locations.createShareLink')}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-muted-foreground block mb-1">{t('locations.linkType')}</label>
          <ComboBox
            options={[
              { value: 'blind', label: t('locations.blindLink') },
              { value: 'specific_user', label: t('locations.specificUserLink') },
              { value: 'worker_sublink', label: t('locations.workerSublink') },
            ]}
            value={tokenType}
            onChange={onTokenTypeChange}
            placeholder={t('locations.linkType')}
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground block mb-1">{t('locations.durationHours')}</label>
          <ComboBox
            options={[
              { value: '24', label: t('locations.hours24') },
              { value: '48', label: t('locations.hours48') },
              { value: '168', label: t('locations.days7') },
            ]}
            value={durationHours}
            onChange={onDurationHoursChange}
            placeholder={t('locations.durationHours')}
          />
        </div>

        {tokenType === 'specific_user' && (
          <div className="sm:col-span-2">
            <label className="text-xs text-muted-foreground block mb-1">{t('locations.specificUserLink')}</label>
            <ComboBox
              options={users}
              value={assignedUserId}
              onChange={onAssignedUserIdChange}
              placeholder={t('locations.specificUserLink')}
            />
          </div>
        )}

        {tokenType === 'worker_sublink' && (
          <div className="sm:col-span-2">
            <label className="text-xs text-muted-foreground block mb-1">{t('locations.workerName')}</label>
            <input
              type="text"
              value={workerName}
              onChange={(e) => onWorkerNameChange(e.target.value)}
              placeholder={t('locations.workerNamePlaceholder')}
              className="w-full bg-background border border-border rounded-lg px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-emerald-500"
            />
          </div>
        )}
      </div>

      <div className="pt-2 flex justify-end">
        <button
          onClick={onCreate}
          disabled={creating || (tokenType === 'worker_sublink' && !workerName.trim())}
          className="px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold rounded-lg shadow transition-colors disabled:opacity-50"
        >
          {creating ? '...' : t('locations.createShareLink')}
        </button>
      </div>
    </div>
  );
};
