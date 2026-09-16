import React, { useState, useEffect } from 'react';
import { UserCheck, AlertCircle } from 'lucide-react';
import { CycleCount, User } from '../../types';
import { api } from '../../lib/api';
import { Modal } from '../common/Modal';
import { AuditAssigneeSelector } from './AuditAssigneeSelector';
import { useI18n } from '../../i18n/useI18n';

interface AssignAuditorsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  audit: CycleCount | null;
  users: User[];
}

export const AssignAuditorsModal: React.FC<AssignAuditorsModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  audit,
  users,
}) => {
  const { t } = useI18n();
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (audit) {
      const existingIds = audit.assignees?.map((a) => a.user_id) || [];
      setSelectedUserIds(existingIds);
    } else {
      setSelectedUserIds([]);
    }
    setError(null);
  }, [audit, isOpen]);

  if (!audit) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await api.assignAuditUsers(audit.id, selectedUserIds);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to update assigned auditors');
    } finally {
      setIsSubmitting(false);
    }
  };

  const footer = (
    <div className="flex justify-end gap-3">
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
      title={t('audits.assignAuditors')}
      subtitle={`${audit.count_number} - ${audit.notes || t('audits.title')}`}
      icon={<UserCheck className="w-5 h-5 text-emerald-400" />}
      footer={footer}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-2.5 text-xs text-red-500">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <p className="text-xs text-foreground-muted">
          {t('audits.assignUsersHint')}
        </p>

        <AuditAssigneeSelector
          users={users}
          selectedUserIds={selectedUserIds}
          onChange={setSelectedUserIds}
          disabled={isSubmitting}
        />
      </form>
    </Modal>
  );
};
