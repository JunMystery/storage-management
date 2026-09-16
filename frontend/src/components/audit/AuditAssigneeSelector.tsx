import React from 'react';
import { X } from 'lucide-react';
import { User } from '../../types';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';

interface AuditAssigneeSelectorProps {
  users: User[];
  selectedUserIds: string[];
  onChange: (userIds: string[]) => void;
  disabled?: boolean;
}

export const AuditAssigneeSelector: React.FC<AuditAssigneeSelectorProps> = ({
  users,
  selectedUserIds,
  onChange,
  disabled = false,
}) => {
  const { t } = useI18n();

  // Filter out already selected users from the dropdown options
  const unselectedUsers = users.filter((u) => !selectedUserIds.includes(u.id));

  const userOptions: ComboBoxOption[] = unselectedUsers.map((u) => ({
    value: u.id,
    label: u.full_name ? `${u.full_name} (@${u.username})` : u.username,
    sublabel: `Role: ${(u.role || 'operator').toUpperCase()}`,
  }));

  const handleSelectUser = (userId: string) => {
    if (!userId || selectedUserIds.includes(userId)) return;
    onChange([...selectedUserIds, userId]);
  };

  const handleRemoveUser = (userId: string) => {
    onChange(selectedUserIds.filter((id) => id !== userId));
  };

  const selectedUsers = users.filter((u) => selectedUserIds.includes(u.id));

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-slate-400">
          {t('audits.assignedAuditors')}
        </label>
        {selectedUserIds.length > 0 && (
          <span className="text-[11px] font-mono text-emerald-500 font-medium">
            {t('audits.auditorsCount', { count: selectedUserIds.length })}
          </span>
        )}
      </div>

      {!disabled && unselectedUsers.length > 0 && (
        <ComboBox
          options={userOptions}
          value=""
          onChange={handleSelectUser}
          placeholder={t('audits.selectAuditor')}
          searchPlaceholder={t('audits.selectAuditor')}
          disabled={disabled}
        />
      )}

      {selectedUsers.length === 0 ? (
        <div className="p-2.5 rounded-xl bg-surface-elevated/50 border border-border border-dashed text-center">
          <span className="text-[11px] text-foreground-subtle italic">
            {t('audits.unassignedAuditorsDesc')}
          </span>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2 pt-1">
          {selectedUsers.map((u) => (
            <div
              key={u.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-surface-elevated border border-border text-xs text-foreground shadow-sm"
            >
              <div className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-500 font-bold text-[10px] flex items-center justify-center border border-emerald-500/20 shrink-0">
                {(u.full_name || u.username).slice(0, 2).toUpperCase()}
              </div>
              <span className="font-medium truncate max-w-[130px]">
                {u.full_name || u.username}
              </span>
              <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-slate-500/15 text-slate-400 font-mono">
                {u.role || 'operator'}
              </span>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => handleRemoveUser(u.id)}
                  className="p-0.5 rounded-md text-foreground-muted hover:text-red-500 hover:bg-red-500/10 transition"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
