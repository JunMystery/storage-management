import React from 'react';
import { Briefcase, Mail, MapPin, Info } from 'lucide-react';
import { User } from '../../types';
import { EmployeeProfile } from '../../types/employee';
import { useI18n } from '../../i18n/useI18n';

interface UserDetailProfileContentProps {
  user: User;
  profile: EmployeeProfile | null;
  primaryDept?: string;
}

export const UserDetailProfileContent: React.FC<UserDetailProfileContentProps> = ({
  user,
  profile,
  primaryDept,
}) => {
  const { t } = useI18n();

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return t('users.notUpdated');
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString();
  };

  const genderLabel = profile?.gender
    ? profile.gender === 'male'
      ? t('users.genderMale')
      : profile.gender === 'female'
      ? t('users.genderFemale')
      : t('users.genderOther')
    : t('users.notUpdated');

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Work Information Card */}
      <div className="p-4 rounded-xl bg-surface border border-border space-y-3">
        <h3 className="text-xs font-bold text-foreground flex items-center space-x-1.5 border-b border-border/70 pb-2">
          <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
          <span>{t('users.workInfo')}</span>
        </h3>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1 border-b border-border/40">
            <span className="text-slate-400">{t('users.employeeCode')}</span>
            <span className="font-mono font-semibold text-foreground">
              {profile?.employee_code || t('users.notUpdated')}
            </span>
          </div>
          <div className="flex justify-between py-1 border-b border-border/40">
            <span className="text-slate-400">{t('users.jobTitle')}</span>
            <span className="font-semibold text-foreground">
              {profile?.job_title || t('users.notUpdated')}
            </span>
          </div>
          <div className="flex justify-between py-1 border-b border-border/40">
            <span className="text-slate-400">{t('users.department')}</span>
            <span className="font-semibold text-emerald-400">
              {primaryDept || t('users.notUpdated')}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-400">{t('users.joinedDate')}</span>
            <span className="font-mono text-slate-300">
              {formatDate(profile?.joined_date)}
            </span>
          </div>
        </div>
      </div>

      {/* Personal & Contact Information Card */}
      <div className="p-4 rounded-xl bg-surface border border-border space-y-3">
        <h3 className="text-xs font-bold text-foreground flex items-center space-x-1.5 border-b border-border/70 pb-2">
          <Mail className="w-3.5 h-3.5 text-emerald-400" />
          <span>{t('users.personalInfo')}</span>
        </h3>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1 border-b border-border/40">
            <span className="text-slate-400">{t('users.email')}</span>
            <span className="font-mono font-semibold text-foreground truncate max-w-[180px]">
              {user.email || profile?.email || '-'}
            </span>
          </div>
          <div className="flex justify-between py-1 border-b border-border/40">
            <span className="text-slate-400">{t('users.phone')}</span>
            <span className="font-mono text-foreground">
              {profile?.phone_number || t('users.notUpdated')}
            </span>
          </div>
          <div className="flex justify-between py-1 border-b border-border/40">
            <span className="text-slate-400">{t('users.gender')}</span>
            <span className="text-slate-300">{genderLabel}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-400">{t('users.dateOfBirth')}</span>
            <span className="font-mono text-slate-300">
              {formatDate(profile?.date_of_birth)}
            </span>
          </div>
        </div>
      </div>

      {/* Address & Bio Full Width */}
      {(profile?.address || profile?.bio) && (
        <div className="p-4 rounded-xl bg-surface border border-border space-y-2.5 md:col-span-2">
          {profile.address && (
            <div className="flex items-start space-x-2 text-xs">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span className="text-slate-400 shrink-0">{t('users.address')}:</span>
              <span className="text-foreground">{profile.address}</span>
            </div>
          )}
          {profile.bio && (
            <div className="flex items-start space-x-2 text-xs pt-1 border-t border-border/50">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span className="text-slate-400 shrink-0">{t('users.bio')}:</span>
              <p className="text-slate-300 leading-relaxed italic">{profile.bio}</p>
            </div>
          )}
        </div>
      )}

      {/* System & Telemetry Full Width Card */}
      <div className="p-4 rounded-xl bg-surface-elevated/30 border border-border space-y-2 text-xs md:col-span-2">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center sm:text-left">
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{t('users.createdAt')}</span>
            <div className="font-mono text-[11px] text-slate-300 mt-0.5">
              {user.created_at ? new Date(user.created_at).toLocaleDateString() : '-'}
            </div>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{t('users.permissions')}</span>
            <div className="font-mono text-[11px] text-emerald-400 font-bold mt-0.5">
              {user.permissions?.length ?? 0} {t('users.permissionsCount')}
            </div>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{t('users.allowedViews')}</span>
            <div className="font-mono text-[11px] text-sky-400 font-bold mt-0.5">
              {user.allowed_views?.length ?? 0} {t('users.viewsSuffix')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
