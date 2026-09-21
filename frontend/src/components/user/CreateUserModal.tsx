import React, { useState, useEffect, useMemo } from 'react';
import { AlertCircle, UserPlus } from 'lucide-react';
import { User, Role, RoleEntity } from '../../types';
import { request } from '../../lib/api';
import { getRoles } from '../../lib/api_roles';
import { Modal } from '../common/Modal';
import { AVAILABLE_VIEWS } from './constants';
import { ViewPermissionsSelector } from './ViewPermissionsSelector';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';

interface CreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const DEFAULT_ROLE_OPTIONS: ComboBoxOption[] = [
  { value: 'admin', label: 'Administrator', sublabel: 'Full System & User Control' },
  { value: 'manager', label: 'Manager', sublabel: 'Approve Orders & Reconcile Audits' },
  { value: 'operator', label: 'Operator', sublabel: 'Scan, Move, Intake & Adjust Assets' },
  { value: 'viewer', label: 'Viewer', sublabel: 'Read-Only Telemetry Access' },
];

export const CreateUserModal: React.FC<CreateUserModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { t } = useI18n();
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('operator');
  const [availableRoles, setAvailableRoles] = useState<RoleEntity[]>([]);
  const [allowedViews, setAllowedViews] = useState<string[]>(
    AVAILABLE_VIEWS.map((v) => v.id)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      getRoles()
        .then((data) => {
          if (data && data.length > 0) setAvailableRoles(data);
        })
        .catch(() => {});
    }
  }, [isOpen]);

  const roleOptions: ComboBoxOption[] = useMemo(() => {
    if (availableRoles.length > 0) {
      return availableRoles.map((r) => ({
        value: r.name,
        label: r.label,
        sublabel: r.description || `@${r.name}`,
      }));
    }
    return DEFAULT_ROLE_OPTIONS;
  }, [availableRoles]);

  const handleRoleChange = (newRole: Role) => {
    setRole(newRole);
    const matched = availableRoles.find((r) => r.name === newRole);
    if (matched && matched.allowed_views && matched.allowed_views.length > 0) {
      setAllowedViews(matched.allowed_views);
    }
  };

  const toggleView = (viewId: string) => {
    if (allowedViews.includes(viewId)) {
      setAllowedViews(allowedViews.filter((id) => id !== viewId));
    } else {
      setAllowedViews([...allowedViews, viewId]);
    }
  };

  const selectAllViews = () => setAllowedViews(AVAILABLE_VIEWS.map((v) => v.id));
  const clearAllViews = () => setAllowedViews([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await request<User>('/api/v1/users', {
        method: 'POST',
        body: JSON.stringify({
          username,
          full_name: fullName,
          email,
          password,
          role,
          allowed_views: allowedViews,
        }),
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to create user');
    } finally {
      setIsSubmitting(false);
    }
  };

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
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition"
      >
        {isSubmitting ? t('common.loading') : t('users.addUser')}
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('users.addUser')}
      subtitle={t('users.subtitle')}
      icon={<UserPlus className="w-5 h-5 text-emerald-400" />}
      maxWidth="xl"
      footer={footerContent}
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Username *</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. jdoe"
              required
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Full Name *</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. John Doe"
              required
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Email Address *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jdoe@company.com"
              required
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Password *</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">{t('users.roleHierarchy')}</label>
          <ComboBox
            options={roleOptions}
            value={role}
            onChange={(v) => handleRoleChange(v as Role)}
            placeholder={t('users.selectRole')}
            searchPlaceholder={t('users.searchRole')}
          />
        </div>

        <ViewPermissionsSelector
          allowedViews={allowedViews}
          onToggleView={toggleView}
          onSelectAll={selectAllViews}
          onReset={clearAllViews}
        />
      </form>
    </Modal>
  );
};
