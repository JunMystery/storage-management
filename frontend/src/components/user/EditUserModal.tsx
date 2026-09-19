import React, { useState, useEffect } from 'react';
import { AlertCircle, UserCheck } from 'lucide-react';
import { User, Role } from '../../types';
import { request } from '../../lib/api';
import { Modal } from '../common/Modal';
import { EditUserFormPanel } from './EditUserFormPanel';
import { useI18n } from '../../i18n/useI18n';

interface EditUserModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const EditUserModal: React.FC<EditUserModalProps> = ({ isOpen, user, onClose, onSuccess }) => {
  const { t } = useI18n();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('operator');
  const [isActive, setIsActive] = useState(true);
  const [newPassword, setNewPassword] = useState<string>('');
  const [mustChangePassword, setMustChangePassword] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !user) return;
    setFullName(user.full_name || '');
    setEmail(user.email || '');
    setRole(user.role || 'operator');
    setIsActive(user.is_active ?? true);
    setNewPassword('');
    setMustChangePassword(true);
    setError(null);
  }, [isOpen, user]);

  if (!isOpen || !user) return null;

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
          new_password: newPassword || undefined,
          must_change_password: newPassword ? mustChangePassword : undefined,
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
    <div className="flex items-center justify-end space-x-3 w-full">
      <button
        type="button"
        onClick={onClose}
        className="px-4 py-2 rounded-xl text-xs font-medium text-foreground bg-surface-elevated hover:bg-surface border border-border transition cursor-pointer"
      >
        {t('common.cancel')}
      </button>
      <button
        type="button"
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition cursor-pointer"
      >
        {isSubmitting ? t('common.loading') : t('common.save')}
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${t('common.edit')}: ${user.username}`}
      subtitle={t('users.subtitle')}
      icon={<UserCheck className="w-5 h-5 text-emerald-400" />}
      maxWidth="lg"
      footer={footerContent}
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <EditUserFormPanel
          fullName={fullName}
          onFullNameChange={setFullName}
          email={email}
          onEmailChange={setEmail}
          role={role}
          onRoleChange={setRole}
          isActive={isActive}
          onIsActiveChange={setIsActive}
          newPassword={newPassword}
          onNewPasswordChange={setNewPassword}
          mustChangePassword={mustChangePassword}
          onMustChangePasswordChange={setMustChangePassword}
        />
      </form>
    </Modal>
  );
};
