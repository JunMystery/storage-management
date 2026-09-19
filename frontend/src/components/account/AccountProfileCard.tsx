import React, { useState } from 'react';
import { User as UserIcon, Mail, Shield, CheckCircle, Save } from 'lucide-react';
import { User } from '../../types';
import { request } from '../../lib/api';
import { useI18n } from '../../i18n/useI18n';
import { useAuth } from '../../context/AuthContext';

interface AccountProfileCardProps {
  user: User;
}

export const AccountProfileCard: React.FC<AccountProfileCardProps> = ({ user }) => {
  const { t } = useI18n();
  const { updateCurrentUser } = useAuth();
  const [fullName, setFullName] = useState<string>(user.full_name || '');
  const [email, setEmail] = useState<string>(user.email || '');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setIsSaving(true);

    try {
      const updated = await request<User>('/api/v1/account/profile', {
        method: 'PUT',
        body: JSON.stringify({ full_name: fullName, email }),
      });
      updateCurrentUser(updated);
      setSuccessMsg(t('account.profileSavedSuccess'));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-border/60">
        <div>
          <h2 className="text-sm font-bold text-foreground flex items-center space-x-2">
            <UserIcon className="w-4 h-4 text-emerald-400" />
            <span>{t('account.profile')}</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">{t('account.profileSubtitle')}</p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          {user.role}
        </span>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs rounded-lg flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-lg">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">{t('account.username')}</label>
            <div className="input-control bg-surface-elevated/50 text-slate-400 cursor-not-allowed border-dashed">
              {user.username}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">{t('account.role')}</label>
            <div className="input-control bg-surface-elevated/50 text-slate-400 cursor-not-allowed border-dashed flex items-center space-x-1.5">
              <Shield className="w-3.5 h-3.5 text-slate-500" />
              <span className="capitalize">{user.role}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">{t('account.fullName')}</label>
            <div className="relative">
              <UserIcon className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t('account.fullNamePlaceholder')}
                className="input-control pl-8 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">{t('account.email')}</label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('account.emailPlaceholder')}
                className="input-control pl-8 text-xs"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition cursor-pointer shadow-sm"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? t('common.saving') : t('account.saveProfile')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
