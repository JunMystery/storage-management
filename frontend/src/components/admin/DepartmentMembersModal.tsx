import React, { useState, useEffect, useCallback } from 'react';
import { X, Users, Trash2, AlertCircle, Plus, ShieldCheck } from 'lucide-react';
import { Department, DepartmentRole, User, UserDepartment } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { api } from '../../lib/api';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { DialogPortal } from '../common/Modal';

interface DepartmentMembersModalProps {
  department: Department;
  onClose: () => void;
}

export const DepartmentMembersModal: React.FC<DepartmentMembersModalProps> = ({
  department,
  onClose,
}) => {
  const { t } = useI18n();
  const [members, setMembers] = useState<UserDepartment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<DepartmentRole>('viewer');
  const [isPrimary, setIsPrimary] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [membersRes, usersRes] = await Promise.all([
        api.getDepartmentMembers(department.id),
        api.getUsers(),
      ]);
      setMembers(membersRes || []);
      setUsers(usersRes || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load members');
    } finally {
      setIsLoading(false);
    }
  }, [department.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) return;

    try {
      setSubmitting(true);
      setError(null);
      await api.assignDepartmentMember(department.id, {
        user_id: selectedUserId,
        role: selectedRole,
        is_primary: isPrimary,
      });
      setSelectedUserId('');
      setIsPrimary(false);
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to assign member');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    try {
      setError(null);
      await api.removeDepartmentMember(department.id, userId);
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to remove member');
    }
  };

  const userOptions: ComboBoxOption[] = users.map((u) => ({
    value: u.id,
    label: `${u.full_name} (@${u.username})`,
    sublabel: u.email,
  }));

  const roleOptions: ComboBoxOption[] = [
    { value: 'viewer', label: t('department.roleViewer') },
    { value: 'operator', label: t('department.roleOperator') },
    { value: 'manager', label: t('department.roleManager') },
  ];

  return (
    <DialogPortal isOpen={true} onClose={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface border border-border rounded-xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-surface-hover/30">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-sm font-semibold text-white">{t('department.manageMembers')}</h3>
              <p className="text-[11px] text-slate-400">{department.name} ({department.code})</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-surface-hover text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-center gap-2 text-rose-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleAddMember} className="p-3 bg-surface-hover/40 border border-border rounded-lg space-y-3">
            <div className="text-xs font-semibold text-white flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              {t('department.addMember')}
            </div>
            <div className="space-y-2">
              <ComboBox
                options={userOptions}
                value={selectedUserId}
                onChange={setSelectedUserId}
                placeholder={t('department.selectUser')}
                size="sm"
              />
              <div className="flex gap-2">
                <div className="flex-1">
                  <ComboBox
                    options={roleOptions}
                    value={selectedRole}
                    onChange={(v) => setSelectedRole(v as DepartmentRole)}
                    placeholder={t('department.role')}
                    size="sm"
                    searchable={false}
                  />
                </div>
                <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer px-2">
                  <input
                    type="checkbox"
                    checked={isPrimary}
                    onChange={(e) => setIsPrimary(e.target.checked)}
                    className="w-3.5 h-3.5 rounded text-emerald-500 border-border"
                  />
                  <span>{t('department.isPrimary')}</span>
                </label>
                <button
                  type="submit"
                  disabled={submitting || !selectedUserId}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50"
                >
                  {t('common.add')}
                </button>
              </div>
            </div>
          </form>

          <div className="max-h-60 overflow-y-auto divide-y divide-border/60">
            {isLoading ? (
              <div className="py-6 text-center text-xs text-slate-500">{t('common.loading')}</div>
            ) : members.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">{t('department.noDepartmentsFoundDesc')}</div>
            ) : (
              members.map((m) => (
                <div key={m.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-medium text-white flex items-center gap-1.5">
                      <span>{m.user_name || m.user_username || m.user_id}</span>
                      {m.is_primary && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                          {t('department.primaryDepartment')}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 capitalize flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-slate-500" />
                      {m.role}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(m.user_id)}
                    className="p-1 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="px-5 py-3 border-t border-border bg-surface-hover/20 flex justify-end">
          <button type="button" onClick={onClose} className="px-4 py-1.5 text-xs rounded-lg bg-surface-hover text-slate-300 hover:text-white">
            {t('common.close')}
          </button>
        </div>
      </div>
    </DialogPortal>
  );
};
