import React from 'react';
import { ArrowRightLeft, Inbox } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { useAppNavigation } from '../../context/NavigationContext';
import { SubTabBar, TabItem } from '../../components/common/SubTabBar';
import { DispatchTransferView } from './DispatchTransferView';
import { StagingIntakeView } from './StagingIntakeView';

export const TransfersHubView: React.FC = () => {
  const { t } = useI18n();
  const { getViewActiveTab, setViewActiveTab, setSubBreadcrumb } = useAppNavigation();
  const activeTab = getViewActiveTab('dispatch', 'dispatch');

  const tabs: TabItem[] = [
    { id: 'dispatch', label: t('nav.tabDispatch'), icon: ArrowRightLeft },
    { id: 'putaway', label: t('nav.tabPutaway'), icon: Inbox },
  ];

  const handleTabChange = (tabId: string) => {
    setViewActiveTab('dispatch', tabId);
    if (tabId === 'putaway') {
      setSubBreadcrumb({
        label: t('nav.tabPutaway'),
        labelKey: 'nav.tabPutaway',
        onBack: () => handleTabChange('dispatch'),
      });
    } else {
      setSubBreadcrumb(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SubTabBar
          tabs={tabs}
          activeTab={activeTab}
          onChange={handleTabChange}
        />
      </div>

      <div key={activeTab} className="animate-in fade-in duration-150">
        {activeTab === 'dispatch' && <DispatchTransferView />}
        {activeTab === 'putaway' && <StagingIntakeView />}
      </div>
    </div>
  );
};
