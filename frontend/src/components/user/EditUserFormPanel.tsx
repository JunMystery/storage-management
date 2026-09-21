import React, { useState, useEffect, useMemo } from 'react';
import { Role, RoleEntity } from '../../types';
import { getRoles } from '../../lib/api_roles';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';

export const ROLE_OPTIONS: ComboBoxOption[] = [
  { value: 'admin', label: 'Administrator', sublabel: 'Full Access' },
  { value: 'manager', label: 'Manager', sublabel: 'Approve & Audit' },
  { value: 'operator', label: 'Operator', sublabel: 'Operations' },
  { value: 'viewer', label: 'Viewer', sublabel: 'Read-Only' },
];

export const STATUS_OPTIONS: ComboBoxOption[] = [
  { value: 'true', label: 'Active Account', sublabel: 'Allowed to Login' },
  { value: 'false', label: 'Disabled / Revoked', sublabel: 'Access Blocked' },
];

interface EditUserFormPanelProps {
  fullName: string;
  onFullNameChange: (val: string) => void;
  email: string;
  onEmailChange: (val: string) => void;
  role: Role;
  onRoleChange: (val: Role) => void;
  isActive: boolean;
  onIsActiveChange: (val: boolean) => void;
  newPassword?: string;
  onNewPasswordChange?: (val: string) => void;
  mustChangePassword?: boolean;
  onMustChangePasswordChange?: (val: boolean) => void;
}

export const EditUserFormPanel: React.FC<EditUserFormPanelProps> = ({
  fullName,
  onFullNameChange,
  email,
  onEmailChange,
  role,
  onRoleChange,
  isActive,
  onIsActiveChange,
  newPassword,
  onNewPasswordChange,
  mustChangePassword,
  onMustChangePasswordChange,
}) => {
  const { t } = useI18n();
  const [availableRoles, setAvailableRoles] = useState<RoleEntity[]>([]);

  useEffect(() => {
    getRoles()
      .then((data) => {
        if (data && data.length > 0) setAvailableRoles(data);
      })
      .catch(() => {});
  }, []);

  const roleOptions: ComboBoxOption[] = useMemo(() => {
    if (availableRoles.length > 0) {
      return availableRoles.map((r) => ({
        value: r.name,
        label: r.label,
        sublabel: r.description || `@${r.name}`,
      }));
    }
    return ROLE_OPTIONS;
  }, [availableRoles]);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">{t('users.fullName')} *</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => onFullNameChange(e.target.value)}
            required
            className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">{t('users.email')} *</label>
          <input
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            required
            className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">{t('users.roleHierarchy')}</label>
          <ComboBox
            options={roleOptions}
            value={role}
            onChange={(v) => onRoleChange(v as Role)}
            placeholder={t('users.selectRole')}
            searchPlaceholder={t('users.searchRole')}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">{t('users.accountStatus')}</label>
          <ComboBox
            options={STATUS_OPTIONS}
            value={String(isActive)}
            onChange={(v) => onIsActiveChange(v === 'true')}
            placeholder={t('users.accountStatus')}
            searchPlaceholder={t('users.searchStatus')}
          />
        </div>
      </div>

      {onNewPasswordChange && (
        <div className="pt-2 border-t border-border space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              {t('users.resetPassword')}
            </label>
            <input
              type="password"
              value={newPassword || ''}
              onChange={(e) => onNewPasswordChange(e.target.value)}
              placeholder={t('auth.password')}
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
          {newPassword && onMustChangePasswordChange && (
            <label className="flex items-center space-x-2 text-xs text-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={mustChangePassword}
                onChange={(e) => onMustChangePasswordChange(e.target.checked)}
                className="rounded border-border text-emerald-600 focus:ring-emerald-500 bg-surface"
              />
              <span>{t('users.resetPassword')}</span>
            </label>
          )}
        </div>
      )}
    </>
  );
};
