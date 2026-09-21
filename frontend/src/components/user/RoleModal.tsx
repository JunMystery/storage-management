import React, { useState, useEffect } from 'react';
import { Shield, Save } from 'lucide-react';
import { Modal } from '../common/Modal';
import { RoleEntity } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { createRole, updateRole } from '../../lib/api_roles';

interface RoleModalProps {
  isOpen: boolean;
  role: RoleEntity | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const RoleModal: React.FC<RoleModalProps> = ({
  isOpen,
  role,
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const isEditing = Boolean(role);

  const [name, setName] = useState('');
  const [label, setLabel] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (role) {
      setName(role.name);
      setLabel(role.label);
      setDescription(role.description || '');
    } else {
      setName('');
      setLabel('');
      setDescription('');
    }
    setError(null);
  }, [role, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !label.trim()) {
      setError('Vui lòng điền mã vai trò và tên hiển thị');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      if (isEditing && role) {
        await updateRole(role.id, {
          label: label.trim(),
          description: description.trim(),
        });
      } else {
        await createRole({
          name: name.trim().toLowerCase(),
          label: label.trim(),
          description: description.trim(),
        });
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Có lỗi xảy ra khi lưu vai trò');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `${t('users.editRole')}: ${role?.label}` : t('users.addRole')}
      subtitle={t('users.rolesSubtitle')}
      icon={<Shield className="w-5 h-5 text-emerald-400" />}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            {t('users.roleName')} <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            disabled={isEditing}
            value={name}
            onChange={(e) => setName(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
            placeholder={t('users.roleNamePlaceholder')}
            className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500 disabled:opacity-50 font-mono"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            {t('users.roleLabel')} <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder={t('users.roleLabelPlaceholder')}
            className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            {t('users.roleDescription')}
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t('users.roleDescriptionPlaceholder')}
            rows={3}
            className="w-full bg-surface-elevated border border-border rounded-xl p-3 text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center justify-end space-x-2 pt-2 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-xl bg-surface-elevated hover:bg-surface border border-border text-slate-300 text-xs font-semibold cursor-pointer transition"
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-900/30 disabled:opacity-50 cursor-pointer transition"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSubmitting ? t('common.loading') : t('common.save')}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
