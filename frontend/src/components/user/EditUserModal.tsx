import React, { useState, useEffect } from 'react';
import { AlertCircle, UserCheck } from 'lucide-react';
import { User, Role } from '../../types';
import { request } from '../../lib/api';
import { Modal } from '../common/Modal';
import { AVAILABLE_VIEWS } from '../UserModals';
import { ViewPermissionsSelector } from './ViewPermissionsSelector';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';

interface EditUserModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onSuccess: () => void;
}

const ROLE_OPTIONS: ComboBoxOption[] = [
  { value: 'admin', label: 'Administrator', sublabel: 'Full Access' },
  { value: 'manager', label: 'Manager', sublabel: 'Approve & Audit' },
  { value: 'operator', label: 'Operator', sublabel: 'Operations' },
  { value: 'viewer', label: 'Viewer', sublabel: 'Read-Only' },
];

const STATUS_OPTIONS: ComboBoxOption[] = [
  { value: 'true', label: 'Active Account', sublabel: 'Allowed to Login' },
  { value: 'false', label: 'Disabled / Revoked', sublabel: 'Access Blocked' },
];

export const EditUserModal: React.FC<EditUserModalProps> = ({ isOpen, user, onClose, onSuccess }) => {
  const { t } = useI18n();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('operator');
  const [isActive, setIsActive] = useState(true);
  const [allowedViews, setAllowedViews] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setEmail(user.email || '');
      setRole(user.role || 'operator');
      setIsActive(user.is_active ?? true);
      setAllowedViews(
        user.allowed_views && user.allowed_views.length > 0
          ? user.allowed_views
          : AVAILABLE_VIEWS.map((v) => v.id)
      );
    }
  }, [user]);

  if (!isOpen || !user) return null;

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
      await request<User>(`/api/v1/users/${user.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          full_name: fullName,
          email,
          role,
          is_active: isActive,
          allowed_views: allowedViews,
        }),
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to update user');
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
        {isSubmitting ? t('common.loading') : t('common.save')}
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('common.edit')}
      subtitle={t('users.subtitle')}
      icon={<UserCheck className="w-5 h-5 text-emerald-400" />}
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
            <label className="block text-xs font-semibold text-slate-400 mb-1">Full Name *</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Email Address *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Role Hierarchy</label>
            <ComboBox
              options={ROLE_OPTIONS}
              value={role}
              onChange={(v) => setRole(v as Role)}
              placeholder="Select access role"
              searchPlaceholder="Search role..."
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Account Status</label>
            <ComboBox
              options={STATUS_OPTIONS}
              value={String(isActive)}
              onChange={(v) => setIsActive(v === 'true')}
              placeholder="Account status"
              searchPlaceholder="Search status..."
            />
          </div>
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
