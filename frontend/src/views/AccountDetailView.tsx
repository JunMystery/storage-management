import React, { useState } from 'react';
import { User as UserIcon, Globe, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/useI18n';
import { SubTabBar, TabItem } from '../components/common/SubTabBar';
import { AccountProfileCard } from '../components/account/AccountProfileCard';
import { AccountPasswordCard } from '../components/account/AccountPasswordCard';
import { AccountSessionsCard } from '../components/account/AccountSessionsCard';

export const AccountDetailView: React.FC = () => {
  const { user } = useAuth();
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<string>('profile');

  if (!user) {
    return null;
  }

  const tabs: TabItem[] = [
    { id: 'profile', label: t('account.tabProfile'), icon: UserIcon },
    { id: 'security', label: t('account.tabSecurity'), icon: KeyRound },
    { id: 'sessions', label: t('account.tabSessions'), icon: Globe },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-4 pb-8">
      {/* Header */}
      <div className="bg-surface border border-border rounded-xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-base font-bold shadow-md shrink-0">
            {user.username ? user.username.slice(0, 2).toUpperCase() : 'ME'}
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground flex items-center space-x-2">
              <span>{user.full_name || user.username}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase font-semibold">
                {user.role}
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">{user.email || user.username}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <SubTabBar tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* Tab Content */}
      <div className="animate-view-fade">
        {activeTab === 'profile' && <AccountProfileCard user={user} />}
        {activeTab === 'security' && <AccountPasswordCard />}
        {activeTab === 'sessions' && <AccountSessionsCard />}
      </div>
    </div>
  );
};
