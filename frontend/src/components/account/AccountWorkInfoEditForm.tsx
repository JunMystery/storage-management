import React, { useState, useEffect } from 'react';
import { Hash, Briefcase, Calendar, Mail, Shield, X, Check } from 'lucide-react';
import { EmployeeProfile, Department } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { request } from '../../lib/api';
import { ComboBox } from '../common/ComboBox';

interface AccountWorkInfoEditFormProps {
  profile: EmployeeProfile;
  onSuccess: (updated: EmployeeProfile) => void;
  onCancel: () => void;
}

export const AccountWorkInfoEditForm: React.FC<AccountWorkInfoEditFormProps> = ({
  profile,
  onSuccess,
  onCancel,
}) => {
  const { t } = useI18n();
  const [employeeCode, setEmployeeCode] = useState(profile.employee_code || '');
  const [jobTitle, setJobTitle] = useState(profile.job_title || '');
  const [departmentId, setDepartmentId] = useState(profile.department_id || '');
  const [joinedDate, setJoinedDate] = useState(
    profile.joined_date ? profile.joined_date.split('T')[0] : ''
  );
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    request<Department[]>('/api/v1/departments')
      .then((data) => {
        if (Array.isArray(data)) setDepartments(data);
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg('');

    try {
      const updated = await request<EmployeeProfile>('/api/v1/account/profile', {
        method: 'PUT',
        body: JSON.stringify({
          full_name: profile.full_name,
          email: profile.email,
          employee_code: employeeCode,
          job_title: jobTitle,
          department_id: departmentId || undefined,
          joined_date: joinedDate || undefined,
        }),
      });
      onSuccess(updated);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update employment details');
    } finally {
      setIsSaving(false);
    }
  };

  const departmentOptions = [
    { value: '', label: t('common.unassigned') },
    ...departments.map((d) => ({
      value: d.id,
      label: `${d.name} (${d.code})`,
    })),
  ];

  return (
    <form onSubmit={handleSave} className="space-y-3.5">
      {errorMsg && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-lg">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            {t('account.employeeCode')}
          </label>
          <div className="relative">
            <Hash className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={employeeCode}
              onChange={(e) => setEmployeeCode(e.target.value)}
              placeholder={t('account.employeeCodeDesc')}
              className="input-control pl-8 text-xs font-mono"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            {t('account.jobTitle')}
          </label>
          <div className="relative">
            <Briefcase className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder={t('account.jobTitlePlaceholder')}
              className="input-control pl-8 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            {t('account.department')}
          </label>
          <ComboBox
            options={departmentOptions}
            value={departmentId}
            onChange={(val) => setDepartmentId(val)}
            placeholder={t('account.selectDepartment')}
            size="sm"
            className="text-xs"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            {t('account.joinedDate')}
          </label>
          <div className="relative">
            <Calendar className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="date"
              value={joinedDate}
              onChange={(e) => setJoinedDate(e.target.value)}
              className="input-control pl-8 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            {t('account.email')}
          </label>
          <div className="input-control bg-surface-elevated/50 text-slate-400 font-mono text-xs cursor-not-allowed border-dashed flex items-center space-x-2">
            <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="truncate">{profile.email}</span>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            {t('account.role')}
          </label>
          <div className="input-control bg-surface-elevated/50 text-slate-400 text-xs cursor-not-allowed border-dashed flex items-center space-x-2">
            <Shield className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="capitalize">{profile.role || 'Operator'}</span>
          </div>
        </div>
      </div>

      <div className="flex justify-end items-center space-x-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-surface-elevated hover:bg-surface-elevated/80 border border-border transition cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          <span>{t('account.cancelEdit')}</span>
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 disabled:opacity-50 transition cursor-pointer shadow-sm"
        >
          <Check className="w-3.5 h-3.5" />
          <span>{isSaving ? t('common.saving') : t('account.saveWorkInfo')}</span>
        </button>
      </div>
    </form>
  );
};
