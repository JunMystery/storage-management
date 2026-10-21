import React from 'react';
import { useI18n } from '../../i18n/useI18n';
import { useAppNavigation } from '../../context/NavigationContext';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { NumberingRulesManager } from './NumberingRulesManager';
import { Sliders, ShieldCheck } from 'lucide-react';

export const SystemSettingsView: React.FC = () => {
  const { t } = useI18n();
  const { navigateToView } = useAppNavigation();

  return (
    <div className="space-y-4 animate-view-fade w-full">
      {/* Header & Breadcrumbs */}
      <ViewHeaderBreadcrumbs
        breadcrumbs={[
          { label: t('nav.administration'), onClick: () => navigateToView('users') },
          { label: t('settings.title'), isCurrent: true },
        ]}
        onBack={() => navigateToView('users')}
        actions={
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold shadow-xs">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t('auth.securityNotice')}</span>
          </div>
        }
      />

      {/* Hero Card */}
      <div className="bg-surface border border-border rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-foreground">{t('settings.numberingRulesTitle')}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{t('settings.numberingRulesSubtitle')}</p>
          </div>
        </div>
      </div>

      {/* Rules Manager */}
      <NumberingRulesManager />
    </div>
  );
};
