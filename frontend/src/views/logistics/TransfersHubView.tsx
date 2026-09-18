import React, { useState } from 'react';
import { ArrowRightLeft, Inbox, FileCode } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { useAuth } from '../../context/AuthContext';
import { useAppNavigation } from '../../context/NavigationContext';
import { SubTabBar, TabItem } from '../../components/common/SubTabBar';
import { DispatchTransferView } from './DispatchTransferView';
import { StagingIntakeView } from './StagingIntakeView';
import { DocumentTemplatesModal } from '../admin/DocumentTemplatesModal';

export const TransfersHubView: React.FC = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const { getViewActiveTab, setViewActiveTab, setSubBreadcrumb } = useAppNavigation();
  const activeTab = getViewActiveTab('dispatch', 'dispatch');
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);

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

        {user?.role === 'admin' && (
          <button
            onClick={() => setIsTemplatesOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 transition text-xs font-semibold shadow-xs cursor-pointer"
            title="Quản lý cấu trúc mẫu phiếu XML hệ thống"
          >
            <FileCode className="w-4 h-4 text-purple-400" />
            <span>Mẫu Phiếu XML</span>
          </button>
        )}
      </div>

      <div key={activeTab} className="animate-in fade-in duration-150">
        {activeTab === 'dispatch' && <DispatchTransferView />}
        {activeTab === 'putaway' && <StagingIntakeView />}
      </div>

      <DocumentTemplatesModal
        isOpen={isTemplatesOpen}
        onClose={() => setIsTemplatesOpen(false)}
      />
    </div>
  );
};
