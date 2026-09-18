import React from 'react';
import { Copy, Check, Trash2, Clock, User, HardHat, Shield } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

export interface AuditShareLink {
  id: string;
  cycle_count_id: string;
  token_type: 'blind' | 'specific_user' | 'worker_sublink';
  raw_token?: string;
  assigned_user_id?: string;
  assigned_user_name?: string;
  worker_name?: string;
  created_by_user_id: string;
  created_by_name?: string;
  claimed_by_user_id?: string;
  claimed_by_name?: string;
  expires_at: string;
  revoked_at?: string;
  created_at: string;
}

interface ShareLinkCardProps {
  link: AuditShareLink;
  isCopied: boolean;
  onCopy: (rawToken: string, id: string) => void;
  onRevoke: (id: string) => void;
}

export const ShareLinkCard: React.FC<ShareLinkCardProps> = ({
  link,
  isCopied,
  onCopy,
  onRevoke,
}) => {
  const { t } = useI18n();
  const isRevoked = !!link.revoked_at;
  const isExpired = new Date(link.expires_at) < new Date();

  const getBadgeStyle = () => {
    if (isRevoked || isExpired) return 'bg-muted text-muted-foreground border-border';
    if (link.token_type === 'worker_sublink') return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    if (link.token_type === 'blind') return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
  };

  return (
    <div
      className={`p-3.5 rounded-xl border transition-all ${
        isRevoked || isExpired
          ? 'bg-card/40 border-border/50 opacity-60'
          : 'bg-card border-border hover:border-emerald-500/30'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center space-x-2 flex-wrap gap-y-1">
            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border ${getBadgeStyle()}`}>
              {link.token_type === 'worker_sublink' ? (
                <HardHat className="w-3 h-3 mr-1" />
              ) : link.token_type === 'blind' ? (
                <Shield className="w-3 h-3 mr-1" />
              ) : (
                <User className="w-3 h-3 mr-1" />
              )}
              {link.token_type === 'worker_sublink'
                ? t('locations.workerBadge')
                : link.token_type === 'blind'
                ? t('locations.blindLink')
                : t('locations.staffBadge')}
            </span>

            {isRevoked && (
              <span className="text-[10px] font-semibold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
                REVOKED
              </span>
            )}
            {!isRevoked && isExpired && (
              <span className="text-[10px] font-semibold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                EXPIRED
              </span>
            )}
          </div>

          <p className="text-xs font-medium text-foreground truncate">
            {link.token_type === 'worker_sublink'
              ? link.worker_name
              : link.token_type === 'specific_user'
              ? link.assigned_user_name || link.assigned_user_id
              : t('locations.blindLink')}
          </p>

          <div className="flex items-center space-x-3 text-[11px] text-muted-foreground">
            {link.claimed_by_name && (
              <span>{t('locations.claimedBy')}: <strong className="text-foreground">{link.claimed_by_name}</strong></span>
            )}
            <span className="flex items-center">
              <Clock className="w-3 h-3 mr-1" />
              {new Date(link.expires_at).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-1 shrink-0">
          {link.raw_token && !isRevoked && !isExpired && (
            <button
              onClick={() => onCopy(link.raw_token!, link.id)}
              className="p-1.5 text-muted-foreground hover:text-emerald-400 rounded-lg hover:bg-emerald-500/10 transition-colors"
              title={t('locations.copyLink')}
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          )}
          {!isRevoked && (
            <button
              onClick={() => onRevoke(link.id)}
              className="p-1.5 text-muted-foreground hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
              title={t('locations.revokeLink')}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
