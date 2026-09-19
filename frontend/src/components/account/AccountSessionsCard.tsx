import React, { useState, useEffect } from 'react';
import { Laptop, Smartphone, Globe, ShieldAlert, Trash2, CheckCircle2, Clock } from 'lucide-react';
import { UserSession } from '../../types';
import { request } from '../../lib/api';
import { useI18n } from '../../i18n/useI18n';
import { dialog } from '../../context/DialogContext';

export const AccountSessionsCard: React.FC = () => {
  const { t, formatDateTime } = useI18n();
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [actionMsg, setActionMsg] = useState<string>('');

  const loadSessions = async () => {
    setIsLoading(true);
    try {
      const data = await request<UserSession[]>('/api/v1/account/sessions');
      setSessions(data || []);
    } catch (err) {
      console.error('Failed to load user sessions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const handleRevokeSingle = async (session: UserSession) => {
    const ok = await dialog.confirm(t('account.revokeSessionConfirm'), 'danger');
    if (!ok) return;

    try {
      await request(`/api/v1/account/sessions/${session.id}`, { method: 'DELETE' });
      setActionMsg(t('account.sessionRevokedSuccess'));
      loadSessions();
    } catch (err: any) {
      dialog.alert(err?.message || 'Failed to revoke session', 'error');
    }
  };

  const handleRevokeAllOther = async () => {
    const ok = await dialog.confirm(t('account.revokeAllOtherConfirm'), 'danger');
    if (!ok) return;

    try {
      await request('/api/v1/account/sessions/other', { method: 'DELETE' });
      setActionMsg(t('account.allOtherSessionsRevoked'));
      loadSessions();
    } catch (err: any) {
      dialog.alert(err?.message || 'Failed to revoke other sessions', 'error');
    }
  };

  const getDeviceIcon = (ua: string) => {
    const lower = ua.toLowerCase();
    if (lower.includes('mobile') || lower.includes('android') || lower.includes('iphone')) {
      return <Smartphone className="w-4 h-4 text-sky-400" />;
    }
    if (lower.includes('mac') || lower.includes('windows') || lower.includes('linux')) {
      return <Laptop className="w-4 h-4 text-emerald-400" />;
    }
    return <Globe className="w-4 h-4 text-purple-400" />;
  };

  const parseBrowser = (ua: string) => {
    if (!ua) return 'Unknown Device';
    if (ua.includes('Edg/')) return 'Microsoft Edge';
    if (ua.includes('Chrome/')) return 'Google Chrome';
    if (ua.includes('Firefox/')) return 'Mozilla Firefox';
    if (ua.includes('Safari/')) return 'Apple Safari';
    return ua.slice(0, 30);
  };

  const otherSessionsCount = sessions.filter((s) => !s.is_current).length;

  return (
    <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border/60">
        <div>
          <h2 className="text-sm font-bold text-foreground flex items-center space-x-2">
            <Globe className="w-4 h-4 text-emerald-400" />
            <span>{t('account.sessions')}</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">{t('account.sessionsSubtitle')}</p>
        </div>

        {otherSessionsCount > 0 && (
          <button
            type="button"
            onClick={handleRevokeAllOther}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition cursor-pointer self-start sm:self-auto"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>{t('account.revokeAllOther')}</span>
          </button>
        )}
      </div>

      {actionMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs rounded-lg flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      {isLoading ? (
        <div className="text-xs text-slate-400 py-6 text-center animate-pulse">{t('common.loading')}</div>
      ) : sessions.length === 0 ? (
        <div className="text-xs text-slate-400 py-6 text-center">{t('common.noResults')}</div>
      ) : (
        <div className="space-y-2.5">
          {sessions.map((sess) => (
            <div
              key={sess.id}
              className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                sess.is_current
                  ? 'bg-emerald-500/5 border-emerald-500/30'
                  : 'bg-surface-elevated/40 border-border hover:bg-surface-elevated/70'
              }`}
            >
              <div className="flex items-start space-x-3 min-w-0">
                <div className="p-2 rounded-lg bg-surface-elevated border border-border shrink-0 mt-0.5">
                  {getDeviceIcon(sess.user_agent)}
                </div>
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold text-foreground truncate">
                      {parseBrowser(sess.user_agent)}
                    </span>
                    {sess.is_current && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        {t('account.currentSessionBadge')}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono flex items-center space-x-2 flex-wrap">
                    <span>{sess.ip_address || '127.0.0.1'}</span>
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>{formatDateTime(sess.created_at)}</span>
                    </span>
                  </div>
                </div>
              </div>

              {!sess.is_current && (
                <button
                  type="button"
                  onClick={() => handleRevokeSingle(sess)}
                  className="flex items-center space-x-1 px-2.5 py-1 text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition border border-transparent hover:border-rose-500/20 self-end sm:self-auto cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t('account.revokeSession')}</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
