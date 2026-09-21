import React, { useState } from 'react';
import { Building2, Briefcase, Hash, Calendar, Mail, Shield, Edit3, CheckCircle } from 'lucide-react';
import { EmployeeProfile } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { usePermission } from '../../hooks/usePermission';
import { AccountWorkInfoEditForm } from './AccountWorkInfoEditForm';

interface AccountWorkInfoCardProps {
  profile: EmployeeProfile;
  onProfileSaved?: (updated: EmployeeProfile) => void;
}

export const AccountWorkInfoCard: React.FC<AccountWorkInfoCardProps> = ({ profile, onProfileSaved }) => {
  const { t, formatDate } = useI18n();
  const { user, can } = usePermission();

  const canEditWorkInfo =
    user?.role === 'admin' ||
    user?.role === 'manager' ||
    can('users:profile_edit') ||
    can('users:edit');

  const [isEditing, setIsEditing] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleSuccess = (updated: EmployeeProfile) => {
    onProfileSaved?.(updated);
    setIsEditing(false);
    setSuccessMsg(t('account.workInfoSavedSuccess'));
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-border/60">
        <div>
          <h2 className="text-sm font-bold text-foreground flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-sky-400" />
            <span>{t('account.workInfoSection')}</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">{t('account.workInfoSubtitle')}</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20">
            {profile.employee_code || 'EMP-SYSTEM'}
          </span>
          {canEditWorkInfo && !isEditing && (
            <button
              type="button"
              onClick={() => {
                setSuccessMsg('');
                setIsEditing(true);
              }}
              className="flex items-center space-x-1 px-2.5 py-1 text-xs font-medium text-sky-400 bg-sky-500/10 hover:bg-sky-500/20 rounded-lg border border-sky-500/20 transition cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{t('account.editWorkInfo')}</span>
            </button>
          )}
        </div>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs rounded-lg flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {isEditing ? (
        <AccountWorkInfoEditForm
          profile={profile}
          onSuccess={handleSuccess}
          onCancel={() => setIsEditing(false)}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {t('account.employeeCode')}
            </label>
            <div className="input-control bg-surface-elevated/50 text-slate-300 font-mono text-xs cursor-not-allowed border-dashed flex items-center space-x-2">
              <Hash className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>{profile.employee_code || t('common.unassigned')}</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {t('account.jobTitle')}
            </label>
            <div className="input-control bg-surface-elevated/50 text-slate-300 text-xs cursor-not-allowed border-dashed flex items-center space-x-2">
              <Briefcase className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>{profile.job_title || t('common.unassigned')}</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {t('account.department')}
            </label>
            <div className="input-control bg-surface-elevated/50 text-slate-300 text-xs cursor-not-allowed border-dashed flex items-center space-x-2">
              <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="truncate">
                {profile.department_name
                  ? `${profile.department_name} ${profile.department_code ? `(${profile.department_code})` : ''}`
                  : t('common.unassigned')}
              </span>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {t('account.joinedDate')}
            </label>
            <div className="input-control bg-surface-elevated/50 text-slate-300 font-mono text-xs cursor-not-allowed border-dashed flex items-center space-x-2">
              <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>{profile.joined_date ? formatDate(profile.joined_date) : t('common.notSpecified')}</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {t('account.email')}
            </label>
            <div className="input-control bg-surface-elevated/50 text-slate-300 font-mono text-xs cursor-not-allowed border-dashed flex items-center space-x-2">
              <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="truncate">{profile.email}</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {t('account.role')}
            </label>
            <div className="input-control bg-surface-elevated/50 text-slate-300 text-xs cursor-not-allowed border-dashed flex items-center space-x-2">
              <Shield className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="capitalize">{profile.role || 'Operator'}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
