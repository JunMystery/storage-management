import React, { useState, useEffect } from 'react';
import { Link, Copy, Check, X } from 'lucide-react';
import { ComboBox } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';
import { dialog } from '../../context/DialogContext';
import { request } from '../../lib/api';
import { ShareLinkCard, AuditShareLink } from './ShareLinkCard';

export type { AuditShareLink };

interface AuditShareLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  cycleCountId: string;
  countNumber: string;
}

export const AuditShareLinkModal: React.FC<AuditShareLinkModalProps> = ({
  isOpen,
  onClose,
  cycleCountId,
  countNumber,
}) => {
  const { t } = useI18n();
  const [links, setLinks] = useState<AuditShareLink[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form State
  const [tokenType, setTokenType] = useState<string>('blind');
  const [workerName, setWorkerName] = useState('');
  const [assignedUserId, setAssignedUserId] = useState('');
  const [durationHours, setDurationHours] = useState('48');
  const [users, setUsers] = useState<{ value: string; label: string }[]>([]);
  const [newlyCreatedToken, setNewlyCreatedToken] = useState<AuditShareLink | null>(null);

  const fetchLinks = async () => {
    try {
      setLoading(true);
      const res = await request<any>(`/api/v1/audits/${cycleCountId}/links`);
      setLinks(res?.data || res || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await request<any>('/api/v1/users');
      const rawList = res?.data || res || [];
      const userList = rawList.map((u: any) => ({
        value: u.id,
        label: `${u.display_name || u.username} (${u.role})`,
      }));
      setUsers(userList);
      if (userList.length > 0 && !assignedUserId) {
        setAssignedUserId(userList[0].value);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (isOpen && cycleCountId) {
      fetchLinks();
      fetchUsers();
      setNewlyCreatedToken(null);
    }
  }, [isOpen, cycleCountId]);

  if (!isOpen) return null;

  const handleCreate = async () => {
    try {
      setCreating(true);
      const body = {
        token_type: tokenType,
        worker_name: tokenType === 'worker_sublink' ? workerName.trim() : null,
        assigned_user_id: tokenType === 'specific_user' ? assignedUserId : null,
        duration_hours: parseInt(durationHours, 10) || 48,
      };

      const res = await request<any>(`/api/v1/audits/${cycleCountId}/links`, {
        method: 'POST',
        body: JSON.stringify(body),
      });

      const tokenData = res?.data || res;
      setNewlyCreatedToken(tokenData);
      setWorkerName('');
      await fetchLinks();
    } catch (err: any) {
      dialog.alert({ message: err?.message || 'Failed to create share link', type: 'error' });
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (linkId: string) => {
    const confirmed = await dialog.confirm({
      title: t('locations.revokeLink'),
      message: t('locations.revokeLinkConfirm'),
      type: 'danger',
    });
    if (!confirmed) return;

    try {
      await request(`/api/v1/audits/${cycleCountId}/links/${linkId}`, {
        method: 'DELETE',
      });
      await fetchLinks();
      dialog.alert({ message: t('locations.linkRevoked'), type: 'success' });
    } catch (err: any) {
      dialog.alert({ message: err?.message || 'Failed to revoke link', type: 'error' });
    }
  };

  const copyToClipboard = (rawToken: string, linkId: string) => {
    const url = `${window.location.origin}/audit-kiosk?token=${rawToken}`;
    navigator.clipboard.writeText(url);
    setCopiedId(linkId);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-surface-elevated">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400">
              <Link className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">{t('locations.shareSession')}</h2>
              <p className="text-xs text-muted-foreground font-mono">{countNumber}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {newlyCreatedToken?.raw_token && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-400">{t('locations.createShareLink')} (Ready)</span>
                <button
                  onClick={() => copyToClipboard(newlyCreatedToken.raw_token!, newlyCreatedToken.id)}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium transition-colors"
                >
                  {copiedId === newlyCreatedToken.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === newlyCreatedToken.id ? t('locations.linkCopied') : t('locations.copyLink')}</span>
                </button>
              </div>
              <p className="text-xs font-mono text-muted-foreground break-all bg-background/50 p-2 rounded border border-border">
                {`${window.location.origin}/audit-kiosk?token=${newlyCreatedToken.raw_token}`}
              </p>
            </div>
          )}

          <div className="p-4 bg-surface-elevated rounded-xl border border-border space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('locations.createShareLink')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">{t('locations.linkType')}</label>
                <ComboBox
                  options={[
                    { value: 'blind', label: t('locations.blindLink') },
                    { value: 'specific_user', label: t('locations.specificUserLink') },
                    { value: 'worker_sublink', label: t('locations.workerSublink') },
                  ]}
                  value={tokenType}
                  onChange={(val) => setTokenType(val)}
                  placeholder={t('locations.linkType')}
                />
              </div>

              <div>
                <label className="text-xs text-muted-foreground block mb-1">{t('locations.durationHours')}</label>
                <ComboBox
                  options={[
                    { value: '24', label: t('locations.hours24') },
                    { value: '48', label: t('locations.hours48') },
                    { value: '168', label: t('locations.days7') },
                  ]}
                  value={durationHours}
                  onChange={(val) => setDurationHours(val)}
                  placeholder={t('locations.durationHours')}
                />
              </div>

              {tokenType === 'specific_user' && (
                <div className="sm:col-span-2">
                  <label className="text-xs text-muted-foreground block mb-1">{t('locations.specificUserLink')}</label>
                  <ComboBox
                    options={users}
                    value={assignedUserId}
                    onChange={(val) => setAssignedUserId(val)}
                    placeholder={t('locations.specificUserLink')}
                  />
                </div>
              )}

              {tokenType === 'worker_sublink' && (
                <div className="sm:col-span-2">
                  <label className="text-xs text-muted-foreground block mb-1">{t('locations.workerName')}</label>
                  <input
                    type="text"
                    value={workerName}
                    onChange={(e) => setWorkerName(e.target.value)}
                    placeholder={t('locations.workerNamePlaceholder')}
                    className="w-full bg-background border border-border rounded-lg px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-emerald-500"
                  />
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={handleCreate}
                disabled={creating || (tokenType === 'worker_sublink' && !workerName.trim())}
                className="px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold rounded-lg shadow transition-colors disabled:opacity-50"
              >
                {creating ? '...' : t('locations.createShareLink')}
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {t('locations.activeShareLinks')} ({links.length})
            </h3>
            {loading ? (
              <div className="py-6 text-center text-xs text-muted-foreground">...</div>
            ) : links.length === 0 ? (
              <div className="py-6 text-center text-xs text-muted-foreground">{t('locations.noActiveLinks')}</div>
            ) : (
              links.map((link) => (
                <ShareLinkCard
                  key={link.id}
                  link={link}
                  isCopied={copiedId === link.id}
                  onCopy={copyToClipboard}
                  onRevoke={handleRevoke}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
