import React, { useState } from 'react';
import { Lock, KeyRound, CheckSquare, Square, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { request, setAccessToken } from '../../lib/api';
import { AuthTokens } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { useAuth } from '../../context/AuthContext';

export const AccountPasswordCard: React.FC = () => {
  const { t } = useI18n();
  const { updateCurrentUser } = useAuth();
  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [revokeOthers, setRevokeOthers] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (newPassword !== confirmPassword) {
      setErrorMsg(t('account.passwordMismatch'));
      return;
    }

    if (newPassword.length < 8) {
      setErrorMsg(t('account.passwordRequirements'));
      return;
    }

    setIsSubmitting(true);
    try {
      const tokens = await request<AuthTokens>('/api/v1/account/change-password', {
        method: 'POST',
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
          revoke_other_sessions: revokeOthers,
        }),
      });

      if (tokens.access_token) {
        setAccessToken(tokens.access_token);
      }
      if (tokens.user) {
        updateCurrentUser(tokens.user);
      }

      setSuccessMsg(t('account.passwordChangeSuccess'));
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update password');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-4">
      <div className="pb-3 border-b border-border/60">
        <h2 className="text-sm font-bold text-foreground flex items-center space-x-2">
          <KeyRound className="w-4 h-4 text-emerald-400" />
          <span>{t('account.passwordChange')}</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">{t('account.passwordSubtitle')}</p>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs rounded-lg flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-lg flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">{t('account.currentPassword')}</label>
          <div className="relative">
            <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••••••"
              className="input-control pl-8 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">{t('account.newPassword')}</label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••••••"
                className="input-control pl-8 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">{t('account.confirmPassword')}</label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                className="input-control pl-8 text-xs"
              />
            </div>
          </div>
        </div>

        <div
          onClick={() => setRevokeOthers(!revokeOthers)}
          className="flex items-start space-x-2.5 pt-1 cursor-pointer select-none group"
        >
          <div className="pt-0.5">
            {revokeOthers ? (
              <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <Square className="w-4 h-4 text-slate-500 group-hover:text-slate-400 shrink-0" />
            )}
          </div>
          <div>
            <div className="text-xs font-medium text-slate-200 group-hover:text-white transition-colors">
              {t('account.revokeOtherSessions')}
            </div>
            <div className="text-[11px] text-slate-400">
              {t('account.revokeOtherSessionsDesc')}
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition cursor-pointer shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSubmitting ? 'animate-spin' : ''}`} />
            <span>{isSubmitting ? t('common.loading') : t('account.changePasswordButton')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
