import React, { useState } from 'react';
import { ShieldAlert, Lock, AlertCircle, RefreshCw } from 'lucide-react';
import { request, setAccessToken } from '../../lib/api';
import { AuthTokens } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';

export const ForcePasswordChangeModal: React.FC = () => {
  const { user, updateCurrentUser } = useAuth();
  const { t } = useI18n();
  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  if (!user?.must_change_password) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
          revoke_other_sessions: true,
        }),
      });

      if (tokens.access_token) {
        setAccessToken(tokens.access_token);
      }
      if (tokens.user) {
        updateCurrentUser(tokens.user);
      } else {
        updateCurrentUser({ ...user, must_change_password: false });
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update password');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={() => {}}
      title={t('account.mustChangePasswordTitle')}
      subtitle={t('account.forceChangeNotice')}
      icon={<ShieldAlert className="w-5 h-5 text-amber-400" />}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="p-3 bg-amber-500/10 border border-amber-500/30 text-amber-300 rounded-xl text-xs flex items-start space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{t('account.mustChangePasswordNotice')}</span>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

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

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-xs tracking-wider uppercase transition shadow-lg shadow-emerald-600/20 cursor-pointer mt-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSubmitting ? 'animate-spin' : ''}`} />
          <span>{isSubmitting ? t('common.loading') : t('account.changePasswordButton')}</span>
        </button>
      </form>
    </Modal>
  );
};
