import React from 'react';
import { Home, ChevronRight } from 'lucide-react';
import { useAppNavigation } from '../../context/NavigationContext';
import { useI18n } from '../../i18n/useI18n';

interface BreadcrumbStep {
  label: string;
  onClick?: () => void;
  isActive?: boolean;
}

export const UniversalBreadcrumbs: React.FC = () => {
  const { currentView, navigateToView, subBreadcrumb } = useAppNavigation();
  const { t } = useI18n();

  const getViewLabel = (view: string): string => {
    switch (view) {
      case 'dashboard':
        return t('common.home');
      case 'inventory-assets':
      case 'assets':
      case 'inventory':
        return t('nav.inventoryAndAssets');
      case 'locations':
        return t('nav.locations');
      case 'categories':
      case 'catalog':
        return t('nav.shortCatalog');
      case 'procurement':
      case 'vendors':
        return t('nav.shortProcurement');
      case 'po-staging':
        return t('nav.poStaging');
      case 'staging-intake':
      case 'dispatch':
        return t('nav.shortTransfers');
      case 'scanner':
        return t('nav.scanner');
      case 'transactions':
        return t('nav.transactions');
      case 'audits':
        return t('nav.audits');
      case 'users':
      case 'departments':
        return t('nav.shortAdmin');
      default:
        return view;
    }
  };

  const steps: BreadcrumbStep[] = [];

  // Tier 1: Home (Dashboard)
  const isDashboard = currentView === 'dashboard' && !subBreadcrumb;
  steps.push({
    label: t('common.home'),
    onClick: isDashboard ? undefined : () => navigateToView('dashboard'),
    isActive: isDashboard,
  });

  // Tier 2 & 3
  if (currentView === 'po-staging') {
    // PO Staging is nested under Procurement
    steps.push({
      label: t('nav.procurement'),
      onClick: () => navigateToView('procurement'),
      isActive: false,
    });
    steps.push({
      label: subBreadcrumb?.label || t('nav.poStaging'),
      isActive: true,
    });
  } else if (currentView !== 'dashboard') {
    const hasSub = Boolean(subBreadcrumb);
    steps.push({
      label: getViewLabel(currentView),
      onClick: hasSub ? (subBreadcrumb?.onBack || (() => navigateToView(currentView))) : undefined,
      isActive: !hasSub,
    });

    if (subBreadcrumb) {
      const displayLabel = subBreadcrumb.labelKey
        ? (t(subBreadcrumb.labelKey as any) || subBreadcrumb.label)
        : subBreadcrumb.label;
      steps.push({
        label: displayLabel,
        isActive: true,
      });
    }
  }

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap text-xs">
      {steps.map((step, idx) => {
        const isFirst = idx === 0;
        return (
          <React.Fragment key={`${step.label}-${idx}`}>
            {!isFirst && <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
            {step.isActive ? (
              <span className="flex items-center gap-1.5 font-semibold text-foreground select-none">
                {isFirst && <Home className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                <span className="truncate max-w-[200px] sm:max-w-xs">{step.label}</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={step.onClick}
                className="flex items-center gap-1.5 text-slate-400 hover:text-emerald-400 transition-colors focus:outline-none cursor-pointer"
              >
                {isFirst && <Home className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate max-w-[150px] sm:max-w-xs">{step.label}</span>
              </button>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
