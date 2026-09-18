import React, { useState } from 'react';
import { Shield, User, HardHat, AlertCircle, ArrowRight } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';
import { setAccessToken } from '../../../lib/api';
import { DialogPortal } from '../../common/Modal';

export interface KioskIdentity {
  type: 'staff' | 'worker';
  name: string;
  userId?: string;
  role?: string;
}

interface AuditLinkGateModalProps {
  isOpen: boolean;
  tokenInfo: {
    token_type: string;
    worker_name?: string;
    assigned_user_name?: string;
  };
  rawToken: string;
  onIdentityConfirmed: (identity: KioskIdentity) => void;
}

export const AuditLinkGateModal: React.FC<AuditLinkGateModalProps> = ({
  isOpen,
  tokenInfo,
  rawToken,
  onIdentityConfirmed,
}) => {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<'staff' | 'worker'>(
    tokenInfo.token_type === 'worker_sublink' ? 'worker' : 'staff'
  );

  // Staff Form
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Worker Form
  const [customWorkerName, setCustomWorkerName] = useState<string>(tokenInfo.worker_name || '');

  if (!isOpen) return null;

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (!data.success) {
        setLoginError(data.error?.message || 'Invalid credentials');
        setLoading(false);
        return;
      }

      const user = data.data.user;
      const perms = user.permissions || [];
      const hasPerm = perms.includes('*') || perms.includes('audits:scan') || user.role === 'admin' || user.role === 'manager';

      if (!hasPerm) {
        setLoginError(t('locations.noAuditPermission'));
        setLoading(false);
        return;
      }

      // Store tokens for staff operations
      setAccessToken(data.data.access_token);
      localStorage.setItem('access_token', data.data.access_token);
      localStorage.setItem('refresh_token', data.data.refresh_token);
      localStorage.setItem('storage_auth_session', JSON.stringify({
        access_token: data.data.access_token,
        refresh_token: data.data.refresh_token,
        user: data.data.user,
        remember: true,
      }));

      // If blind token, claim session
      if (tokenInfo.token_type === 'blind') {
        await fetch('/api/v1/audits/kiosk/claim', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${data.data.access_token}`,
          },
          body: JSON.stringify({ token: rawToken, staff_user_id: user.id }),
        });
      }

      onIdentityConfirmed({
        type: 'staff',
        name: user.full_name || user.username,
        userId: user.id,
        role: user.role,
      });
    } catch (err: any) {
      setLoginError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleWorkerEnter = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = customWorkerName.trim() || tokenInfo.worker_name || 'Worker';
    onIdentityConfirmed({
      type: 'worker',
      name: finalName,
    });
  };

  return (
    <DialogPortal isOpen={isOpen} preventBackdropClose backdropClassName="bg-black/80 backdrop-blur-md">
      <div
        className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 text-center border-b border-border bg-muted/20 space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 mx-auto flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-foreground">{t('locations.kioskGateTitle')}</h2>
          <p className="text-xs text-muted-foreground">{t('locations.kioskGateSubtitle')}</p>
        </div>

        {/* Tab Selector */}
        <div className="grid grid-cols-2 p-1.5 bg-muted/40 border-b border-border text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('staff')}
            className={`py-2 px-3 rounded-lg flex items-center justify-center space-x-2 transition-all ${
              activeTab === 'staff'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <User className="w-4 h-4" />
            <span>{t('locations.tabStaffLogin')}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('worker')}
            className={`py-2 px-3 rounded-lg flex items-center justify-center space-x-2 transition-all ${
              activeTab === 'worker'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <HardHat className="w-4 h-4" />
            <span>{t('locations.tabWorkerEntry')}</span>
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {activeTab === 'staff' ? (
            <form onSubmit={handleStaffLogin} className="space-y-4">
              {loginError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start space-x-2 text-xs text-rose-400">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">{t('auth.username')}</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin, manager..."
                  className="w-full bg-background border border-border rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">{t('auth.password')}</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-background border border-border rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 transition-colors disabled:opacity-50"
              >
                <span>{loading ? t('common.loading') : t('locations.loginToClaim')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleWorkerEnter} className="space-y-4">
              {tokenInfo.worker_name ? (
                <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-1">
                  <span className="text-[11px] text-muted-foreground font-medium">{t('locations.selectWorkerPrompt')}</span>
                  <p className="text-sm font-bold text-amber-400">{tokenInfo.worker_name}</p>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">{t('locations.workerName')}</label>
                  <input
                    type="text"
                    required
                    value={customWorkerName}
                    onChange={(e) => setCustomWorkerName(e.target.value)}
                    placeholder={t('locations.workerNamePlaceholder')}
                    className="w-full bg-background border border-border rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 transition-colors"
              >
                <span>{t('locations.enterAsWorker')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </DialogPortal>
  );
};
