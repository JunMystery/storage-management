import React, { useEffect, useState } from 'react';
import { Smartphone, Globe, Clock, Ban, AlertCircle } from 'lucide-react';
import { User, UserSessionInfo } from '../../types';
import { listUserSessions, revokeUserSession } from '../../lib/api_users';
import { Modal } from '../common/Modal';
import { useI18n } from '../../i18n/useI18n';
import { dialog } from '../../context/DialogContext';

interface UserSessionsModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
}

export const UserSessionsModal: React.FC<UserSessionsModalProps> = ({
  isOpen,
  user,
  onClose,
}) => {
  const { t } = useI18n();
  const [sessions, setSessions] = useState<UserSessionInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const fetchSessions = async () => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await listUserSessions(user.id);
      setSessions(res || []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load sessions');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && user) {
      fetchSessions();
    }
  }, [isOpen, user]);

  const handleRevoke = async (sessionId: string) => {
    if (!user) return;
    const ok = await dialog.confirm(t('users.revokeConfirm'), 'danger');
    if (!ok) return;
    setRevokingId(sessionId);
    try {
      await revokeUserSession(user.id, sessionId);
      await fetchSessions();
    } catch (err: any) {
      setError(err?.message || 'Failed to revoke session');
    } finally {
      setRevokingId(null);
    }
  };

  if (!isOpen || !user) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${t('users.activeSessions')}: ${user.full_name || user.username}`}
      subtitle={t('users.sessionsSubtitle')}
      icon={<Smartphone className="w-5 h-5 text-emerald-400" />}
      maxWidth="lg"
    >
      <div className="space-y-3 text-xs">
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {isLoading ? (
          <div className="py-8 text-center text-slate-400 font-mono">
            {t('common.loading')}
          </div>
        ) : sessions.length === 0 ? (
          <div className="p-6 rounded-xl bg-surface-elevated/40 border border-border text-center text-slate-400 italic">
            {t('users.noActiveSessions')}
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="p-3 rounded-xl bg-surface border border-border flex items-center justify-between gap-3 shadow-sm hover:border-emerald-500/30 transition"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center space-x-2">
                    <Smartphone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-semibold text-foreground truncate max-w-[280px]">
                      {s.user_agent || 'Unknown Device / Browser'}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3 text-[11px] text-slate-400 flex-wrap">
                    <span className="flex items-center space-x-1">
                      <Globe className="w-3 h-3 text-slate-500" />
                      <span className="font-mono text-slate-300">{s.ip_address || '127.0.0.1'}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>{new Date(s.created_at).toLocaleString()}</span>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={revokingId === s.id}
                  onClick={() => handleRevoke(s.id)}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold flex items-center space-x-1.5 transition disabled:opacity-50 shrink-0"
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>{t('users.revokeSession')}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
};
