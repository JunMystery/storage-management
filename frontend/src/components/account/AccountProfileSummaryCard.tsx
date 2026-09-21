import React, { useRef, useState } from 'react';
import { Camera, Building2, Briefcase, Calendar, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { EmployeeProfile } from '../../types';
import { useI18n } from '../../i18n/useI18n';

interface AccountProfileSummaryCardProps {
  profile: EmployeeProfile;
  onAvatarUploaded: (newProfile: EmployeeProfile) => void;
}

export const AccountProfileSummaryCard: React.FC<AccountProfileSummaryCardProps> = ({
  profile,
  onAvatarUploaded,
}) => {
  const { t, formatDate } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string>('');

  const displayName = profile.full_name || profile.username || 'User';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'ME';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError('');
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const res = await fetch('/api/v1/account/avatar', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('access_token') || ''}`,
        },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || data?.message || 'Failed to upload avatar');
      }
      onAvatarUploaded(data.data || data);
    } catch (err: any) {
      setUploadError(err.message || 'Upload failed');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-4 flex flex-col items-center text-center">
      {/* Avatar Container with Upload overlay */}
      <div className="relative group">
        <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-2xl font-bold shadow-md border-2 border-border/80">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={displayName}
              className="w-full h-full object-cover"
              onError={(e) => {
                // Fallback to initials if image fails to load
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          ) : (
            <span>{initials}</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          title={t('account.changeAvatar')}
          className="absolute -bottom-1.5 -right-1.5 p-2 rounded-xl bg-surface-elevated border border-border text-slate-300 hover:text-emerald-400 hover:border-emerald-500/50 shadow-md transition cursor-pointer"
        >
          <Camera className="w-3.5 h-3.5" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {isUploading && (
        <span className="text-[11px] text-emerald-400 animate-pulse font-medium">
          {t('account.uploadingAvatar')}
        </span>
      )}
      {uploadError && (
        <span className="text-[11px] text-rose-400">{uploadError}</span>
      )}

      {/* Basic Identity Details */}
      <div className="space-y-1 w-full">
        <h2 className="text-base font-bold text-foreground truncate">{displayName}</h2>
        <p className="text-xs text-slate-400 font-mono truncate">{profile.email}</p>

        {profile.employee_code && (
          <div className="pt-1">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-slate-800 text-slate-200 border border-slate-700 shadow-inner">
              {profile.employee_code}
            </span>
          </div>
        )}
      </div>

      <div className="w-full border-t border-border/60 pt-3.5 space-y-2.5 text-left text-xs text-slate-300">
        <div className="flex items-center justify-between">
          <span className="text-slate-400 flex items-center space-x-1.5">
            <Briefcase className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{t('account.jobTitle')}</span>
          </span>
          <span className="font-medium text-foreground truncate max-w-[150px]">
            {profile.job_title || t('common.unassigned')}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-400 flex items-center space-x-1.5">
            <Building2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>{t('account.department')}</span>
          </span>
          <span className="font-medium text-foreground truncate max-w-[150px]">
            {profile.department_name || t('common.unassigned')}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-400 flex items-center space-x-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{t('account.role')}</span>
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            {profile.role || 'operator'}
          </span>
        </div>

        {profile.joined_date && (
          <div className="flex items-center justify-between">
            <span className="text-slate-400 flex items-center space-x-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>{t('account.joinedDate')}</span>
            </span>
            <span className="font-mono text-slate-200">
              {formatDate(profile.joined_date)}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          <span className="text-slate-400 flex items-center space-x-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{t('account.status')}</span>
          </span>
          <span className="text-emerald-400 font-medium text-[11px]">
            {t('account.activeStatus')}
          </span>
        </div>
      </div>
    </div>
  );
};
