import React from 'react';
import { ScanBarcode, Link as LinkIcon, User, HardHat, RefreshCw } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';
import { LanguageSelector } from '../../LanguageSelector';
import { KioskIdentity } from './AuditLinkGateModal';

interface AuditKioskTopBarProps {
  sessionData: any;
  tokenInfo: any;
  identity: KioskIdentity | null;
  onOpenShareModal: () => void;
  onRefresh: () => void;
}

export const AuditKioskTopBar: React.FC<AuditKioskTopBarProps> = ({
  sessionData,
  tokenInfo,
  identity,
  onOpenShareModal,
  onRefresh,
}) => {
  const { t } = useI18n();

  return (
    <header className="bg-surface border-b border-border px-4 py-3 sticky top-0 z-30 flex items-center justify-between shadow-sm">
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-primary/10 rounded-xl text-primary font-mono font-bold text-xs flex items-center space-x-1.5">
          <ScanBarcode className="w-4 h-4" />
          <span>KIOSK</span>
        </div>
        <div>
          <h1 className="text-sm font-bold text-foreground flex items-center space-x-2">
            <span>{sessionData?.count_number}</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20">
              {t('locations.auditSessionActive')}
            </span>
          </h1>
          <p className="text-xs text-muted-foreground">
            {sessionData?.location_name || t('locations.allLocations')}
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        {identity && (
          <div
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium ${
              identity.type === 'worker'
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
            }`}
          >
            {identity.type === 'worker' ? <HardHat className="w-4 h-4" /> : <User className="w-4 h-4" />}
            <span className="font-semibold">{identity.name}</span>
          </div>
        )}

        {tokenInfo?.token_type !== 'worker_sublink' && (
          <button
            type="button"
            onClick={onOpenShareModal}
            className="px-3 py-1.5 bg-card hover:bg-muted border border-border rounded-xl text-xs font-semibold flex items-center space-x-1.5 text-foreground transition-colors"
            title={t('locations.manageLinksBtn')}
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t('locations.manageLinksBtn')}</span>
          </button>
        )}

        {/* Scalable Multi-Language Selector Dropdown */}
        <LanguageSelector compact={false} />

        <button
          type="button"
          onClick={onRefresh}
          className="p-2 text-muted-foreground hover:text-foreground rounded-xl hover:bg-muted transition-colors"
          title={t('common.refresh')}
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
